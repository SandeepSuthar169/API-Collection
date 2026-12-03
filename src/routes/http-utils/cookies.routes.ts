import { Router } from 'express';
import {
  getCookies,
  setCookies,
  clearCookies,
} from '@/controllers/http-utils/cookies.controllers';
import { FWrateLimiter, FXlimiter } from '@/limiter/fixedWindow';
import { SLlimiter, SLrateLimiter } from '@/limiter/SlidingWindow';
import {
  cookieQuerySchema,
  validateBody,
} from '@/validation/http-utils/cookies.validation';

const router = Router();

router.route('/get').get(FXlimiter, getCookies);                        // e.g. http://localhost:PORT/api/v1/http-utiles/cookies/get

router.route('/set').post(FXlimiter, setCookies);                      // e.g. http://localhost:PORT/api/v1/http-utiles/cookies/set

router
  .route('/clear')
  .delete(SLlimiter, validateBody(cookieQuerySchema), clearCookies); //e.g. http://localhost:PORT/api/v1/http-utiles/cookies/clear?cookieKey=theme

export default router;
