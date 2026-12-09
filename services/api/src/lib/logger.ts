import pino from 'pino';
import { config } from './config.js';
import { maskShallow } from './mask.js';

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
  // Mask phone numbers in the message and top-level fields of every log line.
  hooks: {
    logMethod(args, method) {
      method.apply(this, args.map(maskShallow) as Parameters<typeof method>);
    },
  },
});
