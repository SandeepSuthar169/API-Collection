import express from "express";
import { FXlimiter } from "@/limiter/fixedWindow";
import { SLlimiter } from "@/limiter/SlidingWindow";
import { 
  createAnnouncementBanner,
  getAllAnnouncementBanner,
  updateAnnouncementBanner,
  getAnnouncementBannerById,
  deleteAnnouncementBanner,
  getActiveAnnouncementBanner,
  scheduleAnnouncementBanner
} from "@/controllers/app/announcement_banner/banner.controller";

const router = express.Router()

router
  .route("/")
  .post(FXlimiter, createAnnouncementBanner)     // e.g. http://localhost:PORT/api/v1/banners 
  .get(SLlimiter, getAllAnnouncementBanner)      // e.g. http://localhost:PORT/api/v1/banners?page=1&limit=10

router
  .route("/:id")
  .patch(FXlimiter, updateAnnouncementBanner)   // e.g. http://localhost:PORT/api/v1/banners:/id 
  .get(FXlimiter, getAnnouncementBannerById)    // e.g. http://localhost:PORT/api/v1/banners:/id
  .delete(FXlimiter,deleteAnnouncementBanner)    // e.g. http://localhost:PORT/api/v1/banners/:id

router
  .route("/active/active-banner")
  .get(SLlimiter, getActiveAnnouncementBanner)   //e.g. http://localhost:PORT/api/v1/banners/active/active-banner?isActive=true&page=1&limit=10

router
  .route("/:id/schedule")
  .patch(FXlimiter, scheduleAnnouncementBanner)    // e.g. http://localhost:PORT/api/v1/banners/:id/schedule

  router
  .route("/:id/extend")
  .patch(FXlimiter, scheduleAnnouncementBanner)    // e.g. http://localhost:PORT/api/v1/banners/:id/extend
export default router;