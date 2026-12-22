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

  // body-parser: bad JSON is the client's mistake, not a server error.
  const parse = err as { type?: string; status?: number };
  if (parse.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'The request body is not valid JSON', details: {} } });
    return;
  }
  if (parse.type === 'entity.too.large') {
    res.status(413).json({ error: { code: 'BODY_TOO_LARGE', message: 'The request body is too large', details: {} } });
    return;
  }

  logger.error({ err }, 'Unhandled error');
  captureError(err);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong', details: {} },
  });
};
