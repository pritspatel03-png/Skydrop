import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../lib/errors.js';
import { requestOtp, verifyOtp, refresh, logout } from '../../services/auth.js';

export const authRouter = Router();

const PHONE_RE = /^\+91[6-9]\d{9}$/;
const appEnum = z.enum(['customer', 'hub', 'dashboard']);

const requestSchema = z.object({
  phone: z.string(),
  app: appEnum.default('customer'),
});
const verifySchema = z.object({
  request_id: z.string().min(1),
  phone: z.string(),
  otp: z.string(),
  device: z.record(z.unknown()).optional(),
});
const refreshSchema = z.object({ refresh_token: z.string().min(1) });
const logoutSchema = z.object({
  refresh_token: z.string().optional(),
  all_devices: z.boolean().optional(),
});

const clientIp = (req: { ip?: string }) => req.ip ?? 'unknown';

authRouter.post('/auth/otp/request', validateBody(requestSchema), async (req, res, next) => {
  try {
    const { phone, app } = req.body as z.infer<typeof requestSchema>;
    if (!PHONE_RE.test(phone)) {
      throw new AppError(422, 'INVALID_PHONE', 'Phone must be +91 followed by 10 digits starting 6-9');
    }
    const out = await requestOtp({
      phone, app, ip: clientIp(req), userAgent: req.header('user-agent') ?? '',
    });
    res.status(200).json(out);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/auth/otp/verify', validateBody(verifySchema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof verifySchema>;
    const out = await verifyOtp({
      request_id: body.request_id, phone: body.phone, otp: body.otp,
      device: body.device ?? {}, ip: clientIp(req),
    });
    res.status(200).json(out);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/auth/refresh', validateBody(refreshSchema), async (req, res, next) => {
  try {
    const { refresh_token } = req.body as z.infer<typeof refreshSchema>;
    res.status(200).json(await refresh(refresh_token));
  } catch (err) {
    next(err);
  }
});

authRouter.post('/auth/logout', validateBody(logoutSchema), async (req, res, next) => {
  try {
    const { refresh_token, all_devices } = req.body as z.infer<typeof logoutSchema>;
    if (all_devices) {
      // Needs a valid access token to know whose devices to log out.
      return requireAuth(req, res, async () => {
        try {
          await logout({ allDevicesUserId: req.user!.id });
          res.status(204).end();
        } catch (err) {
          next(err);
        }
      });
    }
    await logout({ rawToken: refresh_token });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
