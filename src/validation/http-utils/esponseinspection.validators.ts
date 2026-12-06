import { z } from 'zod';
import type { ZodSchema } from "zod";
import type { Request, Response, NextFunction } from "express";

export const setCacheControlHeaderSchema = z.object({
  timeToLive: z
    .string({ error: 'Time to live is missing' })
    .min(1, 'Time to live is missing')
    .refine((val) => !isNaN(Number(val)), {
      message: 'Time to live must be a number',
    })
    .transform(Number),
  cacheResponseDirective: z.enum(['public', 'private'], {
    error: 'Invalid cache directive',
  }),
});


export const validateParams =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    // parsed values, with timeToLive coerced to a number
    req.params = result.data as any;
    next();
  };