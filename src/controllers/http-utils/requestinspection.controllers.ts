import type { Request, Response } from 'express';
import { ApiResponse } from '@/utiles/ApiResponse';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { AppError } from '@/utiles/error.utiles';

export const getRequestHeaders = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      return res.status(200).json(
        new ApiResponse(
          200,
          {
            headers: req.headers,
          },
          'Request headers returned ',
        ),
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const getClientIP = asyncHandler(async (req: Request, res: Response) => {
  try {
    return res.status(200).json(
      new ApiResponse(
        200,
        {
          ip: req.socket.remoteAddress || req.socket.localAddress,
          ipv: req.socket.remoteFamily || req.socket.localFamily,
        },
        'IP information returned',
      ),
    );
  } catch (error) {
    console.error(error);
    throw new AppError('Internal server error', 500);
  }
});

export const getUserAgent = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { userAgent: req.headers['user-agent'] },
            'User agent returned',
          ),
        );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const getPathVariables = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const { pathVariable } = req.params;
      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { pathVariable },
            'Path variables caught successfully',
          ),
        );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const getQueryParameters = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            req.query,
            'Query parameters caught successfully',
          ),
        );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);
