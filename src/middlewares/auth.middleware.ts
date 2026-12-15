import  type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import  pool  from "@/db/pool";

// The user data we attach to req.user (no password, no tokens)
interface AuthUser {
  id: string;
  avatar_url: string;
  avatar_local_path: string;
  username: string;
  email: string;
  role: "ADMIN" | "USER";
  login_type: string;
  is_email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

// Tell TypeScript that req.user exists after verifyJWT runs
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function verifyJWT(req: Request, res: Response, next: NextFunction) {
  try {
    // const authHeader = req.headers.authorization;

    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    console.log("verifyJWT token:", token);
    
    if (!token) {
      return res.status(401).json({ message: "Unauthorized: token missing" });
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as {
      id: string;
    };

    // Get the user from the database.
    const { rows } = await pool.query<AuthUser>(
      `SELECT id, avatar_url, avatar_local_path, username, email, role,
              login_type, is_email_verified, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ message: "Unauthorized: user not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized: invalid or expired token" });
  }
}

// Usage: verifyRole("ADMIN")
export function verifyRole(...allowedRoles: Array<"ADMIN" | "USER">) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: you don't have access" });
    }
    next();
  };
}
