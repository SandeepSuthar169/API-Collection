import  express  from "express";
import { FXlimiter } from "@/limiter/fixedWindow";
import { SLlimiter } from "@/limiter/SlidingWindow";
import {
  createShorturl,
  getUrls
} from "@/controllers/app/urls/urls.controller"

const router = express.Router()


router
  .route("/")
  .post(FXlimiter, createShorturl);  // e.g. http://localhost:PORT/api/v1/urls

router
  .route("/:id")
  .get(SLlimiter ,getUrls);  // e.g. http://localhost:PORT/api/v1/urls/:id

export default router