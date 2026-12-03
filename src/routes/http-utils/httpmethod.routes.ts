import { Router } from "express";
import {
  getRequest,
  postRequest,
  putRequest,
  patchRequest,
  deleteRequest,
} from "@/controllers/http-utils/httpmethod.controllers";

const router = Router();

router.route("/get").get(getRequest);
router.route("/post").post(postRequest);
router.route("/put").put(putRequest);
router.route("/patch").patch(patchRequest);
router.route("/delete").delete(deleteRequest);

export default router;
