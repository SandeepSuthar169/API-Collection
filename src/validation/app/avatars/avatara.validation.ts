import { z } from "zod";

export interface Avatar {
    id: string;
    image_url: string;
    image_name: string
    categories: string;
    created_At: Date;
};


export const avatarCategories = [
  "Clay",
  "Criters",
  "Planets",
  "Sprouts",
  "Thumbs",
] as const;


// 
export const createAvatarBodySchema = z.object({
  image_name: z.string().trim().min(1, "Image name is required").max(255, "Image name must be at most 255 characters"),
  categories: z.enum(avatarCategories),
});

export type CreateAvatarInput = z.infer< typeof createAvatarBodySchema>;

// For Todo Id Schema get Todo by Id --------------------------------
export const avatarParamsSchema = z.object({
  id: z.string().uuid("Invalid avatar id"),
});

export const getAvatarQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

// validators/avatar.validate.ts
export const randomAvatarQuerySchema = z.object({
  categories: z.enum(avatarCategories).optional(),
});

export type RandomAvatarQuery = z.infer<typeof randomAvatarQuerySchema>;