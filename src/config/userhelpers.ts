import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';

export type UserRole = 'USER' | 'ADMIN' | 'SUPER_ADMIN' | 'MANAGER';
export type UserLoginType = 'EMAIL_PASSWORD' | 'GOOGLE' | 'GITHUB';

export interface UserRow {
  id: string;
  avatar_url: string;
  avatar_local_path: string;
  username: string;
  email: string;
  role: UserRole;
  password: string;
  login_type: UserLoginType;
  is_email_verified: boolean;
  refresh_token: string | null;
  forgot_password_token: string | null;
  forgot_password_expiry: Date | null;
  email_verification_token: string | null;
  email_verification_expiry: Date | null;
  created_at: Date;
  updated_at: Date;
}

const SALT_ROUNDS = 10;
const TWENTY_MINUTES_MS = 20 * 60 * 1000;

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function isPasswordCorrect(
  plainPassword: string,
  hashedPassword: string,
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export function generateAccessToken( user: Pick<UserRow, 'id' | 'email' | 'username' | 'role'>,): string {
  const secret = process.env.ACCESS_TOKEN_SECRET!;
  const expiresIn = (process.env.ACCESS_TOKEN_EXPIRY ||
    '1d') as SignOptions['expiresIn'];

  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    },
    secret,
    { expiresIn },
  );
}

export function generateRefreshToken(user: Pick<UserRow, 'id'>): string {
  const secret = process.env.REFRESH_TOKEN_SECRET!;
  const expiresIn = (process.env.REFRESH_TOKEN_EXPIRY ||
    '10d') as SignOptions['expiresIn'];

  return jwt.sign({ id: user.id }, secret, { expiresIn });
}

export function generateTemporaryToken(p0: any): {
  unHashedToken: string;
  hashedToken: string;
  tokenExpiry: Date;
} {
  const unHashedToken = crypto.randomBytes(21).toString('hex');
  const hashedToken = crypto
    .createHash('sha256')
    .update(unHashedToken)
    .digest('hex');
  const tokenExpiry = new Date(Date.now() + TWENTY_MINUTES_MS);

  return { unHashedToken, hashedToken, tokenExpiry };
}
