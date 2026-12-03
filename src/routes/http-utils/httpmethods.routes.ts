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

router.route("/get").get(SLlimiter, getRequest);                       // e.g.  http://localhost:PORT/api/v1/http-utiles/http-methods/get
router.route("/post").post(FXlimiter, postRequest);                    // e.g.  http://localhost:PORT/api/v1/http-utiles/http-methods/post
router.route("/put").put(FXlimiter, putRequest);                       // e.g.  http://localhost:PORT/api/v1/http-utiles/http-methods/put
router.route("/patch").patch(FXlimiter, patchRequest);                 // e.g.  http://localhost:PORT/api/v1/http-utiles/http-methods/patch
router.route("/delete").delete(FXlimiter, deleteRequest);              // e.g.  http://localhost:PORT/api/v1/http-utiles/http-methods/delete

export default router;
