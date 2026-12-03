import { z } from 'zod';
import type { ZodSchema } from "zod";
import type { Request, Response, NextFunction } from "express";

// RFC 6265 token: no spaces, semicolons, commas, '=', quotes, etc.
const cookieName = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/, 'Invalid cookie name');


//  For set cookie query  ------------------------------------
export const setCookieSchema = z
  .object({
    sessionId: z
      .string()
      .min(8, 'sessionId too short')
      .max(128, 'sessionId too long')
      .regex(/^[A-Za-z0-9_-]+$/, 'Invalid sessionId'),
    theme: z.enum(['light', 'dark'], {
      message: 'theme must be light or dark',
    }),
    language: z
      .string()
      .regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid language code (e.g. en, en-US)'),
    currency: z
      .string()
      .length(3, 'currency must be a 3-letter code')
      .regex(/^[A-Z]{3}$/, 'currency must be uppercase (e.g. INR)'),
  })
  .partial()
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one cookie is required',
  });

export type SetCookieBody = z.infer<typeof setCookieSchema>;


//  For Validate cookie query shcema ------------------------------------
export const cookieQuerySchema = z.object({
  cookieKey: z
    .string({ error: 'cookieKey is required' })
    .trim()
    .min(1, 'cookieKey cannot be empty')
    .max(64)
    .regex(/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/, 'Invalid cookie name'),
});

export type CookieQuery = z.infer<typeof cookieQuerySchema>;


export const validateBody =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    res.locals.query = result.data;
    next();
};