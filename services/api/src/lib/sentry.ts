import * as Sentry from '@sentry/node';
import { config } from './config.js';
import { scrubEvent } from './mask.js';

export { maskPhone, scrubEvent } from './mask.js';

export function initSentry(): void {
  if (!config.SENTRY_DSN) return; // disabled in dev/CI
  Sentry.init({
    dsn: config.SENTRY_DSN,
    release: config.SENTRY_RELEASE,
    environment: config.APP_ENV,
    tracesSampleRate: 0,
    beforeSend: (event) => scrubEvent(event),
  });
}

export function captureError(err: unknown): void {
  if (config.SENTRY_DSN) Sentry.captureException(err);
}
