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
  .record(cookieName, z.string().max(4096, 'Cookie value too large'))
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one cookie is required',
  })
  .refine((obj) => Object.keys(obj).length <= 10, {
    message: 'Too many cookies',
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
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      });
    }
    req.body = result.data; // replace with parsed data
    next();
};