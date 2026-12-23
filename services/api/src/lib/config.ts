import { config as loadEnv } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

// Load the repo-root .env regardless of cwd (seed.ts does the same), so the API
// hits the seeded DB whether launched from the root or from services/api. In
// prod the file is absent and injected process.env is used unchanged.
loadEnv({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../../.env') });

// Validated at start-up. Missing/invalid values stop the app with a clear message.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8000),
  DATABASE_URL: z.string().min(1),
  DIRECT_DATABASE_URL: z.string().default(''),
  REDIS_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  OTP_PEPPER: z.string().min(1),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  ML_SERVICE_URL: z.string().url(),
  ML_SERVICE_TOKEN: z.string().min(1),
  SIM_SERVICE_URL: z.string().url().default('http://sim:8200'),
  SIM_SERVICE_TOKEN: z.string().default('dev-sim-service-token'),
  // Simulated hub-staff delays (seconds) before a paid order is loaded.
  DISPATCH_ACCEPT_S: z.coerce.number().default(20),
  DISPATCH_PACK_S: z.coerce.number().default(60),
  DISPATCH_LOAD_S: z.coerce.number().default(30),
  // Secret for signing handoff QR payloads (falls back to JWT_SECRET).
  HANDOFF_SECRET: z.string().default(''),
  // Error tracking (S2-DO-01). Disabled when SENTRY_DSN is empty.
  SENTRY_DSN: z.string().default(''),
  APP_ENV: z.string().default('dev'),
  SENTRY_RELEASE: z.string().default('dev'),
  SMS_PROVIDER: z.enum(['console', 'msg91', 'verifynow', 'twilio_verify']).default('console'),
  OTP_DEV_MODE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  TEST_PHONES: z.string().default(''),
  // Accepted phone prefixes (E.164), comma-separated. +91 only by default.
  ALLOWED_PHONE_PREFIXES: z.string().default('+91'),
  // Message Central VerifyNow (provider generates + checks the code).
  VERIFYNOW_CUSTOMER_ID: z.string().default(''),
  VERIFYNOW_AUTH_KEY: z.string().default(''),
  // Twilio Verify (optional alternative; provider generates + checks).
  TWILIO_ACCOUNT_SID: z.string().default(''),
  TWILIO_AUTH_TOKEN: z.string().default(''),
  TWILIO_VERIFY_SERVICE_SID: z.string().default(''),
  // Stripe test-mode card payments (S5-BE-02). Live keys refused unless real prod.
  STRIPE_SECRET_KEY: z.string().default(''),
  STRIPE_PUBLISHABLE_KEY: z.string().default(''),
  STRIPE_WEBHOOK_SECRET: z.string().default(''),
  STRIPE_CURRENCY: z.string().default('inr'),
  DEMO_MODE: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  // S9: SOS stays off unless switched on; anything without a medical partner is a demo.
  SOS_REQUESTS_ENABLED: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  SOS_PARTNER_APPROVED: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  SOS_HUB_PHONE: z.string().default(''),
  // AUTONOMY.md says 25 %, S7-BE-01 says 20 %: SOS uses the higher until the team decides.
  SOS_BATTERY_RESERVE_PCT: z.coerce.number().default(25),
  EMERGENCY_NUMBER: z.string().default('112'),
  PUSH_ENABLED: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  RENT_ENABLED: z.enum(['true', 'false']).default('true').transform((v) => v === 'true'),
  // Unpaid orders auto-cancel after this many minutes (S5-BE-02).
  UNPAID_CANCEL_MIN: z.coerce.number().default(15),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  console.error(`Invalid environment configuration:\n${missing}\n\nCheck your .env against .env.example.`);
  process.exit(1);
}

// Staging/production must not run with dev conveniences or placeholder secrets.
// Messages name the setting only, never its value.
const PLACEHOLDERS = new Set(['dev-change-me-32-chars-minimum-secret', 'dev-change-me-otp-pepper']);
// NODE_ENV=production counts too: APP_ENV defaults to 'dev', so a deploy that forgets it
// must not quietly keep the dev login code.
if (parsed.data.APP_ENV === 'staging' || parsed.data.APP_ENV === 'production' || parsed.data.NODE_ENV === 'production') {
  const bad: string[] = [];
  for (const name of ['ML_SERVICE_TOKEN', 'SIM_SERVICE_TOKEN'] as const) {
    const value = parsed.data[name];
    if (value.length < 16 || value.startsWith('dev-') || value.startsWith('change-me')) bad.push(`${name} must be >=16 chars and not a placeholder`);
  }
  if (parsed.data.OTP_DEV_MODE) bad.push('OTP_DEV_MODE must be false');
  if (parsed.data.SMS_PROVIDER === 'console') bad.push('SMS_PROVIDER must be a real provider, not console');
  if (parsed.data.TEST_PHONES.trim() !== '') bad.push('TEST_PHONES must be empty');
  if (parsed.data.JWT_SECRET.length < 32 || PLACEHOLDERS.has(parsed.data.JWT_SECRET)) bad.push('JWT_SECRET must be >=32 chars and not the example value');
  if (parsed.data.OTP_PEPPER.length < 32 || PLACEHOLDERS.has(parsed.data.OTP_PEPPER)) bad.push('OTP_PEPPER must be >=32 chars and not the example value');
  if (bad.length) {
    console.error(`Unsafe config for APP_ENV=${parsed.data.APP_ENV} NODE_ENV=${parsed.data.NODE_ENV}:\n${bad.map((b) => `  - ${b}`).join('\n')}`);
    process.exit(1);
  }
}

// S9-BE-01: real people must never rely on an unapproved SOS service.
if (parsed.data.NODE_ENV === 'production' && parsed.data.SOS_REQUESTS_ENABLED && !parsed.data.SOS_PARTNER_APPROVED) {
  console.error('Refusing to start: SOS_REQUESTS_ENABLED is true in production without SOS_PARTNER_APPROVED=true (docs/qa/SOS-SAFETY-GATE.md).');
  process.exit(1);
}

// S5-BE-02: never run live Stripe keys outside real production.
if (parsed.data.DEMO_MODE || parsed.data.NODE_ENV !== 'production') {
  const live = parsed.data.STRIPE_SECRET_KEY.startsWith('sk_live')
    || parsed.data.STRIPE_PUBLISHABLE_KEY.startsWith('pk_live');
  if (live) {
    console.error('Refusing to start with LIVE Stripe keys in non-production / DEMO_MODE. Use sk_test_/pk_test_.');
    process.exit(1);
  }
}

export const config = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
  testPhones: parsed.data.TEST_PHONES.split(',').map((s) => s.trim()).filter(Boolean),
  allowedPhonePrefixes: parsed.data.ALLOWED_PHONE_PREFIXES.split(',').map((s) => s.trim()).filter(Boolean),
};

export type Config = typeof config;
