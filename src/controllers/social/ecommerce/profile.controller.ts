import type { Request, Response } from 'express';
import { ApiResponse } from '@/utiles/ApiResponse';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { AppError } from '@/utiles/error.utiles';


export const getMyEcomProfile = asyncHandler (async (req: Request, res: Response) => {
  try {
        
  } catch (error) {
    console.error(error);
    throw new AppError("Internal server error", 500)
  }
})