import express from "express";
import  { FWrateLimiter, FXlimiter }  from "@/limiter/fixedWindow";
import { SLlimiter, SLrateLimiter } from "@/limiter/SlidingWindow";
import { 
  registerUser, 
  verifyEmail
} from "@/controllers/social/auth/user.controller";


const router = express.Router();


router
    .route("/register")
    .post(FXlimiter, registerUser);           // e.g. http://localhost:PORT/api/v1/social/auth/register

router
    .route("/verify-email")
    .get(verifyEmail);                       // e.g. http://localhost:PORT/api/v1/social/auth/verify-email

export default router;