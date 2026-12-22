import { Router } from 'express';
import { config } from '../../lib/config.js';

// Public, no secrets: lets the apps show a country picker only when more than
// one prefix is allowed, and discover feature flags.
export const configRouter = Router();

configRouter.get('/config', (_req, res) => {
  res.json({
    allowed_phone_prefixes: config.allowedPhonePrefixes,
    otp_dev_mode: config.OTP_DEV_MODE,
    demo_payment: true,
    app_env: config.APP_ENV,
    features: { sos_requests: config.SOS_REQUESTS_ENABLED, rent: config.RENT_ENABLED },
  });
});
