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
  SMS_PROVIDER: z.enum(['console', 'msg91', 'twilio']).default('console'),
  OTP_DEV_MODE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  TEST_PHONES: z.string().default(''),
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
};

export type Config = typeof config;
