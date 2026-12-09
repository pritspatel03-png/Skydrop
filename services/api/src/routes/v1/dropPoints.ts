import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/rbac.js';
import { validateBody } from '../../middleware/validate.js';
import { AppError } from '../../lib/errors.js';
import { nearbyDropPoints, getDropPoint } from '../../services/dropPoints.js';
import { openLocker } from '../../services/handoff.js';

export const dropPointsRouter = Router();

const lockerSchema = z
  .object({ otp: z.string().optional(), qr_payload: z.string().optional() })
  .refine((b) => b.otp || b.qr_payload, { message: 'otp or qr_payload required' });

dropPointsRouter.post(
  '/drop-points/:id/locker/open',
  requireAuth,
  requireRoles('dispatcher', 'admin'),
  validateBody(lockerSchema),
  async (req, res, next) => {
    try {
      res.json(await openLocker(req.params.id, req.body as z.infer<typeof lockerSchema>));
    } catch (err) {
      next(err);
    }
  },
);

dropPointsRouter.get('/drop-points/nearby', requireAuth, async (req, res, next) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (req.query.lat === undefined || req.query.lng === undefined) {
      throw new AppError(400, 'INVALID_COORDINATES', 'lat and lng are required');
    }
    let limit = Number(req.query.limit ?? 3);
    if (!Number.isInteger(limit) || limit < 1 || limit > 10) limit = 3;
    res.json(await nearbyDropPoints(lat, lng, limit));
  } catch (err) {
    next(err);
  }
});

dropPointsRouter.get('/drop-points/:id', requireAuth, async (req, res, next) => {
  try {
    res.json(await getDropPoint(req.params.id));
  } catch (err) {
    next(err);
  }
});
