import { Router } from "express";
import {
  getRequest,
  postRequest,
  putRequest,
  patchRequest,
  deleteRequest,
} from "@/controllers/http-utils/httpmethods.controllers";
import { FXlimiter }  from "@/limiter/fixedWindow";
import { SLlimiter } from "@/limiter/SlidingWindow";

const router = Router();

router.route("/get").get(SLlimiter, getRequest);
router.route("/post").post(FXlimiter, postRequest);
router.route("/put").put(FXlimiter, putRequest);
router.route("/patch").patch(FXlimiter, patchRequest);
router.route("/delete").delete(FXlimiter, deleteRequest);

export default router;
