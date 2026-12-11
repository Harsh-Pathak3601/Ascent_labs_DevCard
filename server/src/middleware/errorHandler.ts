import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { ERROR_CODES } from '../shared/constants/errorCodes.js';
import { HTTP_STATUS } from '../shared/constants/httpStatus.js';
import { AppError } from '../shared/errors/AppError.js';
import type { ApiFailure } from '../shared/types/api.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    const payload: ApiFailure = {
      success: false,
      error: { code: err.code, message: err.message },
    };
    res.status(err.statusCode).json(payload);
    return;
  }

  // Mongoose invalid ObjectId
  if (err instanceof Error && err.name === 'CastError') {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: { code: ERROR_CODES.VALIDATION_ERROR, message: 'Invalid resource identifier' },
    } satisfies ApiFailure);
    return;
  }

  // Mongoose duplicate key
  if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000) {
    res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      error: { code: ERROR_CODES.CONFLICT, message: 'A duplicate record already exists' },
    } satisfies ApiFailure);
    return;
  }

  if (env.NODE_ENV !== 'production') {
    console.error('[errorHandler]', err);
  }

  const message =
    env.NODE_ENV === 'production'
      ? 'An unexpected internal error occurred'
      : err instanceof Error
        ? err.message
        : 'Internal server error';

  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    success: false,
    error: { code: ERROR_CODES.INTERNAL_ERROR, message },
  } satisfies ApiFailure);
}
