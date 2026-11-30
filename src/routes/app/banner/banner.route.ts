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
  scheduleAnnouncementBanner,
  toggleActiveAnnouncementBanner,
  extendAnnouncementBanner,
  duplicateAnnouncementBanner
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
  .route("/b-toggle/:id/toggle")
  .patch(FXlimiter, toggleActiveAnnouncementBanner)    // e.g. http://localhost:PORT/api/v1/banners/b-toggle/:id/toggle

  
router
  .route("/active/active-banner")
  .get(SLlimiter, getActiveAnnouncementBanner)   //e.g. http://localhost:PORT/api/v1/banners/active/active-banner?isActive=true&page=1&limit=10

router
  .route("/b-schedule/:id/schedule")
  .patch(FXlimiter, scheduleAnnouncementBanner)    // e.g. http://localhost:PORT/api/v1/banners/:id/schedule

router
  .route("/b-extend/:id/extend")
  .patch(FXlimiter, extendAnnouncementBanner)    // e.g. http://localhost:PORT/api/v1/banners/b-extend/:id/extend

router
  .route("/b-duplicate/:id/duplicate")
  .post(FXlimiter, duplicateAnnouncementBanner)    // e.g. http://localhost:PORT/api/v1/banners/b-duplicate/:id/duplicate

  
export default router;