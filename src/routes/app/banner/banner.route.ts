import express from "express";
import { FXlimiter } from "@/limiter/fixedWindow";
import { SLlimiter } from "@/limiter/SlidingWindow";
import { 
  createAnnouncementBanner,
  getAllAnnouncementBanner,
  updateAnnouncementBanner
} from "@/controllers/app/announcement_banner/banner.controller";

const router = express.Router()

router
  .route("/")
  .post(FXlimiter, createAnnouncementBanner)     // e.g. http://localhost:PORT/api/v1/banner 
  .get(SLlimiter, getAllAnnouncementBanner)     // e.g. http://localhost:PORT/api/v1/banner?page=1&limit=10

router.
  route("/:id")
  .patch(FXlimiter, updateAnnouncementBanner)   // e.g. http://localhost:PORT/api/v1/banner:/id 
export default router;