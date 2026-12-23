// Env for tests, set before config.ts is imported. Unit tests mock DB/Redis/ML;
// integration tests use the isolated skydrop_test database (see globalSetup).
import { TEST_DATABASE_URL } from './testDbUrl';

process.env.NODE_ENV = 'test';
process.env.RX_BUCKET = '';
process.env.STRIPE_SECRET_KEY = '';
process.env.STRIPE_PUBLISHABLE_KEY = '';
process.env.STRIPE_WEBHOOK_SECRET = '';
process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.DIRECT_DATABASE_URL = TEST_DATABASE_URL;
process.env.REDIS_URL ||= 'redis://localhost:6379'; // set REDIS_URL to run against a private Redis: tests flush it
process.env.JWT_SECRET = 'test-secret-at-least-16-chars';
process.env.OTP_PEPPER = 'test-pepper';
process.env.ML_SERVICE_URL = 'http://127.0.0.1:9'; // refused at once; a DNS miss would stall order tests
process.env.ML_SERVICE_TOKEN = 'test-ml-token';
process.env.CORS_ORIGINS = 'http://localhost:5173';
process.env.SMS_PROVIDER = 'console';
process.env.OTP_DEV_MODE = 'false'; // AC6: dev_otp must never appear
process.env.TEST_PHONES =
  '+919999900001,+919999900002,+919999900003,+919999900004,+919999900005,+919999900006';
// Dispatch: no staff delays in tests so the order->delivered flow runs fast.
process.env.DISPATCH_ACCEPT_S = '0';
process.env.DISPATCH_PACK_S = '0';
process.env.DISPATCH_LOAD_S = '0';
process.env.SIM_SERVICE_URL = 'http://sim:8200';
process.env.SIM_SERVICE_TOKEN = 'test-sim-token';
process.env.HANDOFF_SECRET = 'test-handoff-secret';
