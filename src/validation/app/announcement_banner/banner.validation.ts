import { z } from "zod";

export interface BannerLink {
  label: string;
  url: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  price: string | null; // pg returns DECIMAL as string
  event_Date: Date | null;
  links: BannerLink[];
  is_Active: boolean;
  starts_At: Date | null;
  ends_At: Date | null;
  created_at: Date;
  updated_at: Date;
}

// For Banner Id Schema get Todo by Id --------------------------------
export const bannerParamsSchema = z.object({
  id: z.string().uuid("Invalid banner id"),
});

// For Banner Shcema Create Banner Body -------------------------------- 
export const createBannerSchema = z.object({
    title: z.string().min(1, "Title is required").max(255, "Title must be at most 255 characters"),
    subtitle: z.string().optional(),
    price: z.number().min(0).max(99999999.99).multipleOf(0.01).optional(),
    event_Date: z.coerce.date().optional(),
    links: z
      .array(
        z.object({
          label: z.string().min(1, "Label is required"),
          url: z.string().url("Must be a valid URL"),
        })
      )
      .default([]),
    is_Active: z.boolean().default(true),
    starts_At: z.coerce.date().optional(),
    ends_At: z.coerce.date().optional(),
  })
  .refine((d) => !d.starts_At || !d.ends_At || d.ends_At > d.starts_At, {
    message: "ends_At must be after starts_At",
    path: ["ends_At"],
  });

export type CreateBannerInput = z.infer<typeof createBannerSchema>;

// For Banner Shcema Update Banner Body -------------------------------- 
export const updateBannerSchema = z.object({
    title: z.string().min(1, "Title is required").max(255, "Title must be at most 255 characters"),
    subtitle: z.string().optional(),
    price: z.number().min(0).max(99999999.99).multipleOf(0.01).optional(),
    event_Date: z.coerce.date().optional(),
    links: z
      .array(
        z.object({
          label: z.string().min(1, "Label is required"),
          url: z.string().url("Must be a valid URL"),
        })
      )
      .default([]),
    is_Active: z.boolean().default(true),
    starts_At: z.coerce.date().optional(),
    ends_At: z.coerce.date().optional(),
  })
  .partial()
  .refine((d) => !d.starts_At || !d.ends_At || d.ends_At > d.starts_At, {
    message: "ends_At must be after starts_At",
    path: ["ends_At"],
  });

export type UpdateBannerInput = z.infer<typeof updateBannerSchema>

// For Get Banner with design Query params -------------------------------
export const getBannerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});


// For Banner Active Schema Toggle Banner --------------------------------
export const toggleActiveBannerSchema = z.object({
  is_Active: z.boolean(),
})

export type ToggleActiveBanner = z.infer<typeof toggleActiveBannerSchema> 


// For Banner Active Schema Toggle Banner --------------------------------
export const scheduleBannerSchema = z.object({
    starts_At: z.coerce.date().optional(),
    ends_At: z.coerce.date().optional(),
})

export type ScheduleBanner = z.infer<typeof scheduleBannerSchema> 

// For Banner Active Schema Toggle Banner --------------------------------
export const extendBannerSchema = z.object({
    ends_At: z.coerce.date().optional(),
})

export type ExtendBanner = z.infer<typeof extendBannerSchema> 