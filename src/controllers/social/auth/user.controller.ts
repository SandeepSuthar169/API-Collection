import type { Request, Response } from 'express';
import { ApiResponse } from '@/utiles/ApiResponse';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { AppError } from '@/utiles/error.utiles';

export const generateAccessAndRefreshTokens = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const registerUser = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  try {
  } catch (error) {}
});

export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
  try {
  } catch (error) {}
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  try {
  } catch (error) {}
});

export const resendEmailVerification = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const refreshAccessToken = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
  },
);

export const forgotPasswordRequest = asyncHandler(
  async (req: Request, res: Response) => {
    try {
    } catch (error) {}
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
