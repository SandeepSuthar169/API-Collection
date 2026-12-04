import { Router } from 'express';;
import {
  sendJpegImage,
  sendJpgImage,
  sendPngImage,
  sendSvgImage,
  sendWebpImage
} from "@/controllers/http-utils/images.controllers"
import { FXlimiter } from '@/limiter/fixedWindow';

const router = Router();

router.route("/jpeg").get(FXlimiter, sendJpegImage)
router.route("/jpg").get(FXlimiter, sendJpgImage)
router.route("/png").get(FXlimiter, sendPngImage)
router.route("/svg").get(FXlimiter, sendSvgImage)
router.route("/webp").get(FXlimiter, sendWebpImage)

export default router;
