import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { getSafetyStatus } from '../../services/safety.js';
import { listZones } from '../../services/airspace.js';

// S5-BE-01: any logged-in user; customers/hub staff get the reduced public view.
export const safetyRouter = Router();

safetyRouter.get('/airspace/zones', requireAuth, async (req, res, next) => {
  try {
    res.json(await listZones(String(req.query.bbox ?? ''), req.query.active_at ? String(req.query.active_at) : undefined));
  } catch (err) {
    next(err);
  }
});

safetyRouter.get('/safety/status', requireAuth, async (req, res, next) => {
  try {
    res.json(await getSafetyStatus(req.user!.role, typeof req.query.hub_id === 'string' ? req.query.hub_id : undefined));
  } catch (err) {
    next(err);
  }
});
