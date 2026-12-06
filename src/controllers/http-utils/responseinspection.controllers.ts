import type { Request, Response } from 'express';
import { ApiResponse } from '@/utiles/ApiResponse';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { AppError } from '@/utiles/error.utiles';
import { string } from 'zod';

export const getResponseHeaders = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      res.set({
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': '280',
        etag: '12345',
      });

      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { headers: res.getHeaders() },
            'Response headers returned',
          ),
        );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const setCacheControlHeader = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const { timeToLive, cacheResponseDirective } = req.params;
      res.set(
        'Cache-Control',
        `${cacheResponseDirective}, max-age=${timeToLive}`,
      );

      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { headers: res.getHeaders() },
            'Cache control header has been set',
          ),
        );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const sendHTMLTemplate = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      return res
        .status(200)
        .set('content-type', 'text/html')
        .sendFile('/public/assets/templates/html_response.html', {
          root: './',
        });
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const sendXMLData = asyncHandler(async (req: Request, res: Response) => {
  try {
    return res
      .status(200)
      .set('content-type', 'application/xml')
      .sendFile('/public/assets/templates/xml_response.xml', {
        root: './',
      });
  } catch (error) {
    console.error(error);
    throw new AppError('Internal server error', 500);
  }
});

export const sendGzipResponse = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const animal = 'Tiger';

      res.status(200).send(
        new ApiResponse(
          200,
          {
            contentEncoding: 'gzip',
            string: animal.repeat(1000),
          },
          'Response compressed with gzip',
        ),
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const sendBrotliResponse = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const animal = 'Tiger';
      res.status(200).send(
        new ApiResponse(
          200,
          {
            contentEncoding: 'br',
            string: animal.repeat(1000),
          },
          'Response compressed with brotli',
        ),
      );
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);
