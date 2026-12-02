import pool from '@/db/pool';
import { randomBytes } from 'crypto';
import logger from '@/logger/winston.logger';
import type { Request, Response } from 'express';
import { AppError } from '@/utiles/error.utiles';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import {
  createUrlSchema,
  urlParamsSchema,
} from '@/validation/app/urls/urls.validation';

const ALPHABET =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

const generateShortCode = (length = 7): string =>
  Array.from(randomBytes(length), (b) => ALPHABET[b % ALPHABET.length]).join(
    '',
  );

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:5001';

export const createShorturl = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const parsedBody = createUrlSchema.safeParse(req.body);

      if (!parsedBody.success)
        throw new AppError(parsedBody.error.message, 400);

      const { originalUrl, customCode, expiresInDays } = parsedBody.data;

      const expiresAt = expiresInDays
        ? new Date(Date.now() + expiresInDays * 24 * 60 * 1000)
        : null;

      const query = `
        INSERT INTO urls ( 
          original_url, 
          short_code, 
          expires_at 
        )
        VALUES  ( 
          $1, 
          $2, 
          $3 
        )
        RETURNING 
          id,  
          original_url, 
          short_code, 
          created_at, 
          expires_at
    `;
      const maxAttempts = customCode ? 1 : 5;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const shortCode = generateShortCode();
        try {
          const { rows } = await pool.query(query, [
            originalUrl,
            shortCode,
            expiresAt,
          ]);
          const row = rows[0];
          return res.status(201).json({
            success: true,
            data: {
              id: row.id,
              originalUrl: row.original_url,
              shortCode: row.short_code,
              shortUrl: `${BASE_URL}/${row.short_code}`,
              createdAt: row.created_at,
              expiresAt: row.expires_at,
            },
          });
        } catch (err: any) {
          if (err.code === '23505') {
            if (customCode) {
              return res
                .status(409)
                .json({
                  success: false,
                  message: 'Custom code already in use',
                });
            }
            continue; // generated code collided, try again
          }
          console.error('createShortUrl error:', err);
          return res.status(500).json({
            success: false,
            message: 'Internal server error',
          });
        }
      }
    } catch (error) {
      console.error(error);
      throw new AppError('Could not generate a unique code, try again', 500);
    }
  },
);

export const getUrls = asyncHandler(async (req: Request, res: Response) => {
  try {
    const parsedId = urlParamsSchema.safeParse(req.params);
    
    if (!parsedId.success) throw new AppError(parsedId.error.message, 400);

    const { id } = parsedId.data;

    const result = await pool.query(
      `
      SELECT 
        id,
        original_url,
        short_code,
        "created_at",
        "expires_at"
      FROM urls
      WHERE id = $1
      AND (expires_at IS NULL OR expires_at > NOW())`,
      [id],
    );

    const data = result.rows[0];

    if (!data) throw new AppError('Urls not found', 404);

    return res.status(200).json({
      success: true,
      message: 'Urls get successfully',
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    throw new AppError('Internal server error', 500);
  }
});
