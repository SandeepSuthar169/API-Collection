import { Router } from 'express';
import {
  getClientIP,
  getPathVariables,
  getQueryParameters,
  getRequestHeaders,
  getUserAgent,
} from '@/controllers/http-utils/requestinspection.controllers';
import { FXlimiter } from '@/limiter/fixedWindow';

const router = Router();

router.route('/headers').get(FXlimiter, getRequestHeaders);
router.route('/ip').get(FXlimiter, getClientIP);
router.route('/user-agent').get(FXlimiter, getUserAgent);
router.route('/path-variable/:pathVariable').get(FXlimiter, getPathVariables);
router.route('/query-parameter').get(FXlimiter, getQueryParameters);

export default router;
