import type { NextFunction, Response } from 'express';
import { z } from 'zod';
import { ValidationError } from '../shared/errors/AppError.js';

export interface RequestSchemas {
  body?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
  params?: z.ZodTypeAny;
}

export function validateRequest(schemas: RequestSchemas) {
  return (req: { body: unknown; query: unknown; params: unknown }, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const message = error.issues.map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`).join('; ');
        next(new ValidationError(message));
        return;
      }
      next(error);
    }
  };
}
