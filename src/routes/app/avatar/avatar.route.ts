import express from "express";
import  { FWrateLimiter }  from "@/limiter/fixedWindow";
import { SLrateLimiter } from "@/limiter/SlidingWindow";
import {
    createAvatars,
    getAllAvatars,
    getAvatarById,
    getRamdomAvatar
} from "@/controllers/app/avatar/avtar.controller";
import { uploadImage } from "@/middlewares/uploadImage.middleware";

export const FXlimiter = FWrateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many attempts, try again in 15 minutes"
})

export const SLlimiter = SLrateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many attempts, try again in 15 minutes"
})

const router = express.Router();

router
  .route("/")
  .post(FXlimiter, uploadImage, createAvatars)
  .get(SLlimiter, getAllAvatars);                  // e.g. http://localhost:PORT/api/v1/avatars?page=1&limit=10
  
router
    .route("/:id")
    .get(SLlimiter, getAvatarById)                 // e.g.  http://localhost:PORT/api/v1/avatars/e5049973-a748-49d8-8160-a0b91d7ac3a8

router
    .route("/r-avatar/random")
    .get(SLlimiter, getRamdomAvatar)               // e.g. http://localhost:PORT/api/v1/avatars/r-avatar/random?categories=Clay

export default router;
