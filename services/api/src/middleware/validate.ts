import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';

// Validate req.body against a zod schema; on failure the ZodError reaches the
// global error handler, which returns 400 VALIDATION_ERROR with field details.
export function validateBody(schema: ZodSchema): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(result.error);
    req.body = result.data;
    next();
  };
}
