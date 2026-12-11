import type { Request, Response } from 'express';
import { ERROR_CODES } from '../shared/constants/errorCodes.js';
import { HTTP_STATUS } from '../shared/constants/httpStatus.js';

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    error: {
      code: ERROR_CODES.RESOURCE_NOT_FOUND,
      message: 'API route not found',
    },
  });
}
