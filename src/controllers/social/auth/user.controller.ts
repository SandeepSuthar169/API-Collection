import pool from '@/db/pool';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { AppError } from '@/utiles/error.utiles';
import { sendVerificationEmail } from '@/utiles/email';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import {
  tokenPairSchema,
  createuserBodySchema,
  loginuserBodySchema,
  userIdSchema,
  type TokenPair,
} from '@/validation/social/auth.validation';
import {
  generateAccessToken,
  generateRefreshToken,
  generateTemporaryToken,
  type UserRow,
} from '@/config/userhelpers';
import { ApiResponse } from '@/utiles/ApiResponse';
import { cookieOptions } from '@/middlewares/auth.middleware';

type TokenUser = Pick<UserRow, 'id' | 'email' | 'username' | 'role'>;

const hashToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const generateAccessAndRefreshTokens = async (
  userId: string,
): Promise<TokenPair> => {
  const parsedId = userIdSchema.safeParse(userId);

  if (!parsedId.success) throw new AppError('Invalid user ID', 400);

  try {
    const { rows } = await pool.query<TokenUser>(
      `SELECT id, email, username, role
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [parsedId.data],
    );

    const user = rows[0];
    if (!user) throw new AppError('User not found', 404);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await pool.query(`UPDATE users SET refresh_token = $1 WHERE id = $2`, [
      refreshToken,
      user.id,
    ]);

    return tokenPairSchema.parse({ accessToken, refreshToken });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error(error);
    throw new AppError('Failed to generate access and refresh tokens', 500);
  }
};

export const registerUser = asyncHandler(
  async (req: Request, res: Response) => {
    // try {
    const parsedBody = createuserBodySchema.safeParse(req.body);
    if (!parsedBody.success) throw new AppError('Invalid user', 400);

    const email = parsedBody.data.email.toLowerCase().trim();
    const username = parsedBody.data.username.toLowerCase().trim();
    const { password } = parsedBody.data;
    const role = parsedBody.data;

    const existing = await pool.query(
      `SELECT 1 FROM users WHERE email = $1 OR username = $2 LIMIT 1`,
      [email, username],
    );
    if (existing.rows[0]) {
      throw new AppError('User with email or username already exists', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const client = await pool.connect();

    let user: Pick<UserRow, 'id' | 'email' | 'username' | 'role'>;

    try {
      await client.query('BEGIN');

      const { rows } = await client.query<TokenUser>(
        `INSERT INTO users (
            username, email, password, role, is_email_verified,
            email_verification_token, email_verification_expiry
          )
          VALUES ($1, $2, $3, $4, false, $5, $6)
          RETURNING id, username, email, role`,
        [username, email, hashedPassword, 'USER', hashToken(rawToken), expiry],
      );
      user = rows[0]!;

      // await client.query(`INSERT INTO ecom_profiles (owner_id) VALUES ($1)`, [
      //   user.id,
      // ]);
      // await client.query(`INSERT INTO social_profiles (owner_id) VALUES ($1)`, [
      //   user.id,
      // ]);

      await client.query('COMMIT');
    } catch (error: any) {
      await client.query('ROLLBACK');
      if (error.code === '23505') {
        throw new AppError('User with email or username already exists', 409);
      }
      throw error;
    } finally {
      client.release();
    }

    // Send verification email for email should currect.
    try {
      await sendVerificationEmail(user.email, user.username, rawToken);
    } catch (err) {
      console.error('Verification email failed:', err);
    }

    res.status(201).json({
      success: true,
      message: 'Registered. Check your email to verify your account.',
      data: user,
    });

    // } catch (error) {
    //   console.error(error)  ;
    //   throw new AppError('Failed to register user', 500);
    // }
  },
);

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const token = req.query.token;
  if (typeof token !== 'string' || !token) {
    throw new AppError('Invalid token', 400);
  }

  const { rows } = await pool.query(
    `UPDATE users
     SET is_email_verified = true
     WHERE email_verification_token = $1
       AND email_verification_expiry > NOW()
     RETURNING id`,
    [hashToken(token)],
  );

  if (!rows[0]) throw new AppError('Token is invalid or expired', 400);

  res.status(200).json({ success: true, message: 'Email verified' });
});

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  try {
    const parsedBody = loginuserBodySchema.safeParse(req.body);

    if (!parsedBody.success) throw new AppError('Invalid User', 400);

    const email = parsedBody.data.email.toLowerCase().trim();
    const password = parsedBody.data.password.trim();

    const user = await pool.query(
      `SELECT * FROM users
         WHERE email = $1`,
      [email.toLowerCase().trim()],
    );
    if (!user.rows[0]) throw new AppError('User not found', 404);

    const isPasswordValid = await bcrypt.compare(
      password,
      user.rows[0].password,
    );
    if (!isPasswordValid) throw new AppError('Invalid password', 401);

    const accessToken = generateAccessToken(user.rows[0]);
    const refreshToken = generateRefreshToken(user.rows[0]);

    console.log('accessToken', accessToken);
    console.log('refreshToken', refreshToken);

    return res
      .status(200)
      .cookie('accessToken', accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000,
      })
      .cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({
        success: true,
        user: {
          username: user.rows[0].username,
          email: user.rows[0].email,
          role: user.rows[0].role,
          is_email_verified: user.rows[0].is_email_verified,
        },
        accessToken,
        refreshToken,
      });
  } catch (error) {
    console.error(error);
    throw new AppError('Internal server error', 500);
  }
});

export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
  // verifyJWT already guarantees req.user, but this keeps TypeScript and future routes safe
  if (!req.user) throw new AppError('Unauthorized', 401);

  await pool.query(
    `UPDATE users
     SET refresh_token = NULL
     WHERE id = $1`,
    [req.user.id],
  );

  return res
    .status(200)
    .clearCookie('accessToken', cookieOptions)
    .clearCookie('refreshToken', cookieOptions)
    .json(new ApiResponse(200, {}, 'User logged out'));
});

export const resendEmailVerification = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      // find user by req.user.id
      const user = await pool.query(
        `
          SELECT * FROM users
          WHERE id = $1
        `,
        [req.user?.id],
      );

      // Validate user. user exist or not
      if (!user.rows[0]) throw new AppError('User does not exist', 404);

      // Check the user verify or not user.is_email_verified
      if (user.rows[0].is_email_verified === true)
        throw new AppError('User email alread verified', 400);

      // Generate the hashedToken, tokenExpiry, unHashedToken
      const { tokenExpiry, unHashedToken } = generateTemporaryToken(
        user.rows[0],
      );

      //  user.emailVerificationToken = hashedToken, user.emailVerificationExpiry = tokenExpiry;
      user.rows[0].is_email_verified = unHashedToken;
      user.rows[0].is_email_verified = tokenExpiry;

      const rawToken = crypto.randomBytes(32).toString('hex');

      // send Email for virify email
      try {
        await sendVerificationEmail(
          user.rows[0].email,
          user.rows[0].username,
          rawToken,
        );
      } catch (err) {
        console.error('Verification email failed:', err);
      }
      return res
        .status(201)
        .json(new ApiResponse(200, {}, 'Mail has been sent to your mail ID'));
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const refreshAccessToken = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const incomingRefreshToken = req.cookies.refreshToken;
      if (!incomingRefreshToken)
        throw new AppError('Refresh token missing', 401);

      const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
      if (!refreshTokenSecret)
        throw new AppError('Refresh token secret is not configured', 500);

      try {
        const decodedToken = jwt.verify(
          incomingRefreshToken,
          refreshTokenSecret,
        );
        if (typeof decodedToken === 'string' || !decodedToken.id) {
          throw new AppError('Invalid refresh token', 401);
        }

        const user = await pool.query<UserRow>(
          `SELECT * FROM users
           WHERE id = $1
           LIMIT 1`,
          [decodedToken?.id],
        );

        if (!user.rows[0] || user.rows[0].refresh_token !== incomingRefreshToken) throw new AppError('Invalid refresh token', 401);

        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user.rows[0].id);

        return res
          .status(200)
          .cookie('accessToken', accessToken, {
            ...cookieOptions,
            maxAge: 15 * 60 * 1000,
          })
          .cookie('refreshToken', refreshToken, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000,
          })
          .json(
            new ApiResponse(
              200,
              { accessToken, refreshToken },
              'Token refreshed',
            ),
          );
      } catch (error) {
        throw new AppError('Invalid refresh token', 401);
      }
    } catch (error) {
      error instanceof AppError
        ? res.status(error.statusCode).json({ message: error.message })
        : res.status(500).json({ message: 'Internal server error' });
    }
  },
);

export const forgotPasswordRequest = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = req.body;

      
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const resetForgottenPassword = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const changeCurrentPassword = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const assignRole = asyncHandler(async (req: Request, res: Response) => {
  try {
  } catch (error) {}
});

export const getCurrentUser = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const handleSocialLogin = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const updateUserAvatar = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);
