import { string, z } from "zod";
import type { 
  UserLoginType, 
  UserRole 
} from "@/config/userhelpers";

export interface User {
  id: string;
  avatar_url: string;
  avatar_local_path: string;
  username: string;
  email: string;
  role: UserRole;
  password: string;
  login_type: UserLoginType;
  is_email_verified: boolean;
  refresh_token: string | null;
  forgot_password_token: string | null;
  forgot_password_expiry: Date | null;
  email_verification_token: string | null;
  email_verification_expiry: Date | null;
  created_at: Date;
  updated_at: Date;
}

export const userIdSchema = z.string().uuid("Invalid user ID format");

export const tokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type TokenPair = z.infer<typeof tokenPairSchema>;

export const USER_ROLES = ["MANAGER", "SUPER_ADMIN", "USER", "ADMIN"] as const satisfies readonly UserRole[];

export const createuserBodySchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(
      /^[a-z0-9_]+$/,
      'Username can only contain lowercase letters, numbers and underscores',
    )
    .toLowerCase(),

  email: z.string().trim().toLowerCase().email('Invalid email address'),

  password: z
    .string()
    .trim()
    .min(6, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),

  role: z.enum(USER_ROLES).default('USER'),
});

export type UserBody = z.infer<typeof createuserBodySchema>;