import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import type { ApiSuccess } from '../types/api.js';

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Request successful',
  statusCode: number = HTTP_STATUS.OK,
): void {
  const payload: ApiSuccess<T> = { success: true, data, message };
  res.status(statusCode).json(payload);
}

export function asyncHandler<Req extends Request = Request>(
  fn: (req: Req, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    void fn(req as Req, res, next).catch(next);
  };
}
