import express from "express";
import  { FWrateLimiter, FXlimiter }  from "@/limiter/fixedWindow";
import { SLlimiter, SLrateLimiter } from "@/limiter/SlidingWindow";
import { 
    loginUser,
  logoutUser,
  registerUser, 
  resendEmailVerification, 
  verifyEmail
} from "@/controllers/social/auth/user.controller";
import { verifyJWT } from "@/middlewares/auth.middleware";


const router = express.Router();


router
    .route("/register")
    .post(FXlimiter, registerUser);           // e.g. http://localhost:PORT/api/v1/social/auth/register

router
    .route("/verify-email")
    .get(verifyEmail);                       // e.g. http://localhost:PORT/api/v1/social/auth/verify-email

router
    .route("/login")
    .post(loginUser)                        // e.g. http://localhost:PORT/api/v1/social/auth/login

router
    .route("/logout")                    
    .post(verifyJWT, logoutUser)            // e.g. http://localhost:PORT/api/v1/social/auth/logout

router
    .route("/resendEmailVerification")
    .post(verifyEmail, resendEmailVerification)  // e.g. http://localhost:PORT/api/v1/social/auth/resendEmailVerification

 
export default router;