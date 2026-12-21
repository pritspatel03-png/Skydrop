import { stock } from '../../services/opsDashboard.js';
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/rbac.js';
import { hotspots, demandForecast, staffing, cached } from '../../services/insights.js';

// ML insights for the ops dashboard (dispatcher/admin). Read-only, 5-min cached.
export const insightsRouter = Router();
insightsRouter.use(requireAuth, requireRoles('dispatcher', 'admin'));

const hotspotsQ = z.object({
  date_from: z.string().optional(), date_to: z.string().optional(),
  hour: z.coerce.number().int().min(0).max(23).optional(),
  hub_id: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),
});
const forecastQ = z.object({
  scope: z.enum(['city', 'hub']).default('city'),
  hub_id: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(), from: z.string().optional(), to: z.string().optional(),
});
const staffingQ = z.object({ date: z.string(), hub_id: z.string().regex(/^[a-zA-Z0-9_-]+$/).optional() });

const cacheKey = (req: { path: string; originalUrl: string }) => `insights:${req.originalUrl}`;

insightsRouter.get('/hotspots', async (req, res, next) => {
  try {
    const q = hotspotsQ.parse(req.query);
    res.json(await cached(cacheKey(req), () => hotspots(q)));
  } catch (err) { next(err); }
});

insightsRouter.get('/demand-forecast', async (req, res, next) => {
  try {
    const q = forecastQ.parse(req.query);
    res.json(await cached(cacheKey(req), () => demandForecast(q)));
  } catch (err) { next(err); }
});

insightsRouter.get('/staffing', async (req, res, next) => {
  try {
    const q = staffingQ.parse(req.query);
    res.json(await cached(cacheKey(req), () => staffing(q)));
  } catch (err) { next(err); }
});

import { etaAccuracy } from '../../services/eta.js';
insightsRouter.get('/eta-accuracy', async (req,res,next) => {
  try {
    const date = z.union([z.literal(''),z.string().date()]).default('');
    const filters = z.object({ from: date,to: date,hub_id: z.string().default(''),mode: z.enum(['','bike','walk','drone']).default('') }).parse(req.query);
    res.json(await etaAccuracy(filters.from,filters.to,filters.hub_id,filters.mode));
  } catch (err) { next(err); }
});

insightsRouter.get('/stock-forecast', async (req,res,next) => {
  try { res.json(await stock(z.string().min(1).optional().parse(req.query.hub_id))); } catch(err){next(err);}
});
