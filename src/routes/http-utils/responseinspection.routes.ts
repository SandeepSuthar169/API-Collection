import {
  Router,
  type Response,
  type Request,
  type NextFunction,
} from 'express';
import {
  getResponseHeaders,
  sendBrotliResponse,
  sendGzipResponse,
  sendHTMLTemplate,
  sendXMLData,
  setCacheControlHeader,
} from '@/controllers/http-utils/responseinspection.controllers';
import compression from 'compression';
import {
  setCacheControlHeaderSchema,
  validateParams,
} from '@/validation/http-utils/esponseinspection.validators';

const router = Router();

router
  .route('/cache/:timeToLive/:cacheResponseDirective')
  .get(validateParams(setCacheControlHeaderSchema), setCacheControlHeader);

router.route('/header').get(getResponseHeaders);
router.route('/html').get(sendHTMLTemplate);
router.route('/xml').get(sendXMLData);

const acceptGzipOnly = (req: Request, res: Response, next: NextFunction) => {
  req.headers['accept-encoding'] = req.headers['accept-encoding']
    ?.split(',')
    .filter((encoding) => encoding.trim().split(';')[0] !== 'br')
    .join(',');
  next();
};

router.route('/gzip').get(acceptGzipOnly, compression(), sendGzipResponse);
router.route('/brotli').get(compression(), sendBrotliResponse);

export default router;
