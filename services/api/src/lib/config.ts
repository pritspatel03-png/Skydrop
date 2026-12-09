import 'dotenv/config';
import { z } from 'zod';

// Validated at start-up. Missing/invalid values stop the app with a clear message.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8000),
  DATABASE_URL: z.string().min(1),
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
  DISPATCH_MIN_BATTERY: z.coerce.number().default(60),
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
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  console.error(`Invalid environment configuration:\n${missing}\n\nCheck your .env against .env.example.`);
  process.exit(1);
}

export const config = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
  testPhones: parsed.data.TEST_PHONES.split(',').map((s) => s.trim()).filter(Boolean),
  allowedPhonePrefixes: parsed.data.ALLOWED_PHONE_PREFIXES.split(',').map((s) => s.trim()).filter(Boolean),
};

export type Config = typeof config;
