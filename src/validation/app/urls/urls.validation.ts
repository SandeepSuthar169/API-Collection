import z from "zod"

export interface Url {
  id: string;
  original_url: string;
  short_code: string ;
  created_At: Date;
  expires_at: Date ;
}

// For Url Schema Create Urls --------------------------------
export const createUrlSchema = z.object({
  originalUrl: z
    .string()
    .url("Invalid URL")
    .refine((u) => /^https?:\/\//i.test(u), "Only http/https URLs are allowed"),
  customCode: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{4,20}$/, "4-20 chars: letters, numbers, _ or -")
    .optional(),
  expiresInDays: z.number().int().positive().max(365).optional(),
});


// For Url Id gets --------------------------------
export const urlParamsSchema = z.object({
  id: z.string().uuid("Invalid url id"),
})

export type UrlParamsInput = z.infer<typeof urlParamsSchema>;