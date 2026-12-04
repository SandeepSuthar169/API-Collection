import type { Request, Response } from 'express';
import { AppError } from '@/utiles/error.utiles';
import { ApiResponse } from '@/utiles/ApiResponse';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';

export const sendJpegImage = asyncHandler(
  async (_req: Request, res: Response) => {
    try {
      return res.status(200).sendFile(
        '/public/assets/images/Linus-Torvalds.jpeg',
        {
          root: process.cwd(),
        },
        (err) => {
          if (err) next(new AppError('Image not found', 404));
        },
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const sendJpgImage = asyncHandler(
  async (_req: Request, res: Response) => {
    try {
      return res.status(200).sendFile(
        '/public/assets/images/Brendan-Eich.jpg',
        {
          root: process.cwd(),
        },
        (err) => {
          if (err) next(new AppError('Image not found', 404));
        },
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const sendPngImage = asyncHandler(
  async (_req: Request, res: Response) => {
    try {
      return res.status(200).sendFile(
        '/public/assets/images/Guillermo-Rauch.png',
        {
          root: process.cwd(),
        },
        (err) => {
          if (err) next(new AppError('Image not found', 404));
        },
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const sendSvgImage = asyncHandler(
  async (_req: Request, res: Response) => {
    try {
      return res.status(200).sendFile(
        '/public/assets/images/james-gosling.svg',
        {
          root: process.cwd(),
        },
        (err) => {
          if (err) next(new AppError('Image not found', 404));
        },
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const sendWebpImage = asyncHandler(
  async (_req: Request, res: Response) => {
    try {
      return res.status(200).sendFile(
        '/public/assets/images/Guido-van-Rossum.webp',
        {
          root: process.cwd(),
        },
        (err) => {
          if (err) next(new AppError('Image not found', 404));
        },
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);
function next(arg0: AppError) {
  throw new Error('Function not implemented.');
}
