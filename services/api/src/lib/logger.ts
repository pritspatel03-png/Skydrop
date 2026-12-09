import pino from 'pino';
import { config } from './config.js';

export const logger = pino({
  level: config.NODE_ENV === 'test' ? 'silent' : 'info',
  // Never log secrets: Authorization headers, OTPs and tokens are redacted.
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.body.otp',
      'req.body.password',
      'res.headers["set-cookie"]',
    ],
    remove: true,
  },
});
