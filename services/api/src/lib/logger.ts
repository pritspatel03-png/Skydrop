import pino from 'pino';
import { config } from './config.js';
import { maskShallow } from './mask.js';

export const redactPaths = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-sos-token"]',
  'req.body.phone',
  'req.body.place',
  'req.body.landmark',
  'req.body.otp',
  'req.body.password',
  'res.headers["set-cookie"]',
];

export const logger = pino({
  level: config.NODE_ENV === 'test' ? 'silent' : 'info',
  // Never log secrets: Authorization headers, OTPs and tokens are redacted.
  redact: {
    paths: redactPaths,
    remove: true,
  },
  // Mask phone numbers in the message and top-level fields of every log line.
  hooks: {
    logMethod(args, method) {
      method.apply(this, args.map(maskShallow) as Parameters<typeof method>);
    },
  },
});
