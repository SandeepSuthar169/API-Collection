import express from "express";
import  { FXlimiter }  from "@/limiter/fixedWindow";
import { SLlimiter } from "@/limiter/SlidingWindow";
import {
    createAvatars,
    getAllAvatars,
    getAvatarById,
    getRamdomAvatar
} from "@/controllers/app/avatar/avtar.controller";
import { uploadImage } from "@/middlewares/uploadImage.middleware";



const router = express.Router();

router
  .route("/")
  .post(FXlimiter, uploadImage, createAvatars)     // e.g. http://localhost:PORT/api/v1/avatars
  .get(SLlimiter, getAllAvatars);                  // e.g. http://localhost:PORT/api/v1/avatars?page=1&limit=10
  
router
    .route("/:id")
    .get(SLlimiter, getAvatarById)                 // e.g.  http://localhost:PORT/api/v1/avatars/e50473-a748-49d8-8160-a0b91d7ac3a8

router
    .route("/r-avatar/random")
    .get(SLlimiter, getRamdomAvatar)               // e.g. http://localhost:PORT/api/v1/avatars/r-avatar/random?categories=Clay

export default router;
