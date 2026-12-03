import type { Request, Response } from 'express';
import { ApiResponse } from '@/utiles/ApiResponse';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { AppError } from '@/utiles/error.utiles';
import {
  setCookieSchema,
  cookieQuerySchema,
} from '@/validation/http-utils/cookies.validation';

export const getCookies = asyncHandler(async (req: Request, res: Response) => {
  try {
    res.status(200).json(
      new ApiResponse(
        200,
        {
          cookies: req.cookies,
        },
        'Cookies request',
      ),
    );
  } catch (error) {
    console.error(error);
    throw new AppError('Internal server error', 500);
  }
});

export const setCookies = asyncHandler(async (req: Request, res: Response) => {
  try {
    const parsedBody = setCookieSchema.safeParse(req.body);

    if (!parsedBody.success) {
      throw new AppError(parsedBody.error.issues.map((i) => i.message).join(', '), 400);
    }
    
    const cookieObject = parsedBody.data;

    Object.entries(cookieObject).forEach(([name, value]) => {
      res.cookie(name, value);
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          cookie: {
            ...req.cookies,
            ...cookieObject,
          },
        },
        'Cookie has been set',
      ),
    );
  } catch (error) {
    console.error(error);
    throw new AppError('Internal server error', 500);
  }
});

export const clearCookies = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const cookieKey = cookieQuerySchema.safeParse(req.query);

      if (!cookieKey.success) throw new AppError('Validation failed', 400);

      const key = Object.values(cookieKey.data)[0] as string;

      return res
        .status(200)
        .clearCookie(key)
        .json(
          new ApiResponse(200, {
            cookie: {
              ...req.cookies,
              [key]: undefined,
            },
          }),
        );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);
