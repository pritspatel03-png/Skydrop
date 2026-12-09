import * as Sentry from '@sentry/node';
import { config } from './config.js';

// Mask phone numbers so they never reach Sentry or logs: keep the +<cc> prefix
// and the last 4 digits (+919812345678 -> +91******5678).
// shortcut: assumes a 10-digit subscriber number (true for +91/+1 here); revisit
// if other country formats are added.
export function maskPhone(text: string): string {
  return text.replace(/\+\d{7,15}/g, (m) => {
    const d = m.slice(1);
    const ccLen = Math.max(0, d.length - 10);
    return `+${d.slice(0, ccLen)}${'*'.repeat(Math.max(0, d.length - ccLen - 4))}${d.slice(-4)}`;
  });
}

const OTP_KEYS = /otp|pepper|secret|token|authorization|password|refresh/i;

// Recursively mask phone strings and drop OTP/secret-ish values in an event.
export function scrubEvent<T>(value: T): T {
  if (typeof value === 'string') return maskPhone(value) as unknown as T;
  if (Array.isArray(value)) return value.map(scrubEvent) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = OTP_KEYS.test(k) ? '[redacted]' : scrubEvent(v);
    return out as T;
  }
  return value;
}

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
