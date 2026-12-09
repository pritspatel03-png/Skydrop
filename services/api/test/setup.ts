// Env for tests, set before config.ts is imported. Unit tests mock DB/Redis/ML;
// integration tests use the isolated skydrop_test database (see globalSetup).
import { TEST_DATABASE_URL } from './testDbUrl';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.JWT_SECRET = 'test-secret-at-least-16-chars';
process.env.OTP_PEPPER = 'test-pepper';
process.env.ML_SERVICE_URL = 'http://ml:8100';
process.env.ML_SERVICE_TOKEN = 'test-ml-token';
process.env.CORS_ORIGINS = 'http://localhost:5173';
process.env.SMS_PROVIDER = 'console';
process.env.OTP_DEV_MODE = 'false'; // AC6: dev_otp must never appear
process.env.TEST_PHONES =
  '+919999900001,+919999900002,+919999900003,+919999900004,+919999900005,+919999900006';
