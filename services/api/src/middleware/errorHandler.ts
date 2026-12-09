import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';
import { captureError } from '../lib/sentry.js';

// Global error handler: always emits { error: { code, message, details } }.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of err.issues) fields[issue.path.join('.') || '_'] = issue.message;
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Request validation failed', details: { fields } },
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.status).json(err.toBody());
    return;
  }

  logger.error({ err }, 'Unhandled error');
  captureError(err);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong', details: {} },
  });
};
