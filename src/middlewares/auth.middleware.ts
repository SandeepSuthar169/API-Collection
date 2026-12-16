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
  // try {
    // const authHeader = req.headers.authorization;

    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    console.log("verifyJWT token:", token);
    
    if (!token) {
      return res.status(401).json({ message: "Unauthorized: token missing" });
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as {
      id: string;
    };
    console.log("decoded", decoded);
    

    // Get the user from the database.
    const user = await pool.query(
      `SELECT * FROM users
       WHERE id = $1`,
      [decoded.id]
    );
    console.log("user", user.rows[0]);
    

    
    if (!user.rows[0]) {
      return res.status(401).json({ message: "Unauthorized: user not found" });
    }

    req.user = user.rows[0];
    next();
  // } catch (error) {
  //   return res.status(401).json({ message: "Unauthorized: invalid or expired token" });
  // }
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

export  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
  };
