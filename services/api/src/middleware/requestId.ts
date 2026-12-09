import type { RequestHandler } from 'express';
import { randomUUID } from 'node:crypto';

// Read X-Request-ID if the client sent one, else generate; echo it back.
export const requestId: RequestHandler = (req, res, next) => {
  const id = req.header('X-Request-ID') ?? randomUUID();
  res.locals.requestId = id;
  res.setHeader('X-Request-ID', id);
  next();
};
