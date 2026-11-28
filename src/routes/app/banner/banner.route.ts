import express from "express";
import { FXlimiter } from "@/limiter/fixedWindow";
import { SLlimiter } from "@/limiter/SlidingWindow";
import { 
  createAnnouncementBanner,
  updateAnnouncementBanner
} from "@/controllers/app/announcement_banner/banner.controller";

const router = express.Router()

router
  .route("/")
  .post(FXlimiter, createAnnouncementBanner)     // e.g. http://localhost:PORT/api/v1/banner 

router.
  route("/:id")
  .patch(FXlimiter, updateAnnouncementBanner)   // e.g. http://localhost:PORT/api/v1/banner:/id 
export default router;