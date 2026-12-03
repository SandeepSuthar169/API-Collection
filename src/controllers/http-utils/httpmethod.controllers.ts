import type { 
  Request,
  Response 
} from 'express';
import { ApiResponse } from '@/utiles/ApiResponse';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';

const getRequestMethodPayload = (req: Request) => {
  return {
    method: req.method,
    headers: req.headers,
    origin: req.socket.localAddress,
    url: req.protocol + '://' + req.headers.host + req.originalUrl,
  };
};

export const getRequest = asyncHandler(async (req: Request, res: Response) => {
  return res
    .status(200)
    .json(new ApiResponse(
      200, 
      getRequestMethodPayload(req), 
      'GET request'
    ));
});


export const postRequest = asyncHandler(async (req: Request, res: Response) => {
  return res
    .status(200)
    .json(new ApiResponse(
      200, 
      getRequestMethodPayload(req), 
      'PUT request'
    ));
});


export const putRequest = asyncHandler(async (req: Request, res: Response) => {
  return res
    .status(200)
    .json(new ApiResponse(
      200, 
      getRequestMethodPayload(req), 
      'PUT request'
    ));
});


export const patchRequest = asyncHandler(async (req: Request, res: Response) => {
  return res
    .status(200)
    .json(new ApiResponse(
      200, 
      getRequestMethodPayload(req), 
      'PATCH request'
    ));
});


export const deleteRequest = asyncHandler(async (req: Request, res: Response) => {
  return res
    .status(200)
    .json(new ApiResponse(
      200, 
      getRequestMethodPayload(req), 
      'DELETE request'
    ));
});
