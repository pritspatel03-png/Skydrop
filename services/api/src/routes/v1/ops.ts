import { z } from 'zod';
import { riders, summary, modes, changeModes, modeInput } from '../../services/opsDashboard.js';
import { Router } from 'express';
import { opsOrder, confirmRisk } from '../../services/risk.js';
import { askCopilot, copilotHistory } from '../../services/copilot.js';
import { getSummary, istDate } from '../../services/dailySummary.js';
import { getKite, putKite, kiteInput } from '../../services/kite.js';
import { createZone, updateZone, deleteZone, planRoute, zoneInput, zonePatch } from '../../services/airspace.js';
import { AppError } from '../../lib/errors.js';
import { requireAuth } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/rbac.js';
import { fleetDrones, fleetFlights, opsOrders, kpis } from '../../services/ops.js';
import { createHold, deleteHold } from '../../services/safety.js';

// Ops surfaces are dispatcher/admin only (hub staff are scoped elsewhere).
export const opsRouter = Router();
opsRouter.use(requireAuth, requireRoles('dispatcher', 'admin'));

// S5-BE-01: manual safety holds (city or hub). Weather holds are automatic and
// cannot be created/deleted here.
opsRouter.post('/holds', async (req, res, next) => {
  try {
    const b = (req.body ?? {}) as { scope?: string; hub_id?: string; reason?: string; ends_at?: string };
    const out = await createHold(
      { scope: b.scope ?? '', hub_id: b.hub_id, reason: b.reason ?? '', ends_at: b.ends_at },
      req.user!.id,
    );
    res.status(201).json(out);
  } catch (err) {
    next(err);
  }
});

opsRouter.delete('/holds/:id', async (req, res, next) => {
  try {
    await deleteHold(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

opsRouter.get('/fleet/drones', async (req, res, next) => {
  try {
    res.json(await fleetDrones(req.query.hub_id as string | undefined));
  } catch (err) {
    next(err);
  }
});

opsRouter.get('/fleet/flights', async (req, res, next) => {
  try {
    res.json(await fleetFlights(req.query.active !== 'false', req.query.hub_id as string | undefined));
  } catch (err) {
    next(err);
  }
});

opsRouter.get('/orders', async (req, res, next) => {
  try {
    let limit = Number(req.query.limit ?? 20);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) limit = 20;
    res.json(
      await opsOrders({
        status: req.query.status as string | undefined,
        hubId: req.query.hub_id as string | undefined,
        from: req.query.from as string | undefined,
        to: req.query.to as string | undefined,
        q: req.query.q as string | undefined,
        cursor: req.query.cursor as string | undefined,
        limit,
      }),
    );
  } catch (err) {
    next(err);
  }
});

opsRouter.get('/orders/:id', async (req, res, next) => {
  try { res.json(await opsOrder(req.params.id)); } catch (err) { next(err); }
});
opsRouter.post('/orders/:id/risk/confirm', async (req, res, next) => {
  try { res.json(await confirmRisk(req.params.id, req.user!.id)); } catch (err) { next(err); }
});

opsRouter.get('/kpis', async (req, res, next) => {
  try {
    res.json(await kpis(req.query.date as string | undefined, req.query.hub_id as string | undefined));
  } catch (err) {
    next(err);
  }
});

import { controlOrder, commandDrone } from '../../services/controls.js';

const field = (value: unknown) => typeof value === 'string' ? value.trim() : '';
for (const action of ['hold', 'release', 'reassign']) {
  opsRouter.post('/orders/:id/' + action, async (req, res, next) => {
    try {
      res.json(await controlOrder(req.params.id, action, req.user!.id, field(req.body?.reason), field(req.body?.drone_id)));
    } catch (err) { next(err); }
  });
}
opsRouter.post('/drones/:id/command', async (req, res, next) => {
  try {
    res.json(await commandDrone(req.params.id, field(req.body?.action), req.user!.id, field(req.body?.reason)));
  } catch (err) { next(err); }
});
opsRouter.post('/airspace/zones', async (req, res, next) => {
  try { res.status(201).json(await createZone(zoneInput.parse(req.body), req.user!.id)); } catch (err) { next(err); }
});
opsRouter.patch('/airspace/zones/:zoneId', async (req, res, next) => {
  try { res.json(await updateZone(req.params.zoneId, zonePatch.parse(req.body), req.user!.id)); } catch (err) { next(err); }
});
opsRouter.delete('/airspace/zones/:zoneId', async (req, res, next) => {
  try { await deleteZone(req.params.zoneId, req.user!.id); res.status(204).end(); } catch (err) { next(err); }
});
const point = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });
opsRouter.post('/routes/plan', async (req, res, next) => {
  try {
    const body = z.object({ from: point, to: point, allow_yellow: z.boolean().default(false), payload_g: z.number().int().min(0).default(0) })
      .safeParse(req.body);
    if (!body.success) throw new AppError(400, 'INVALID_COORDINATES', 'from and to need lat and lng');
    res.json(await planRoute(body.data.from, body.data.to, body.data.payload_g, body.data.allow_yellow));
  } catch (err) { next(err); }
});

opsRouter.post('/copilot/ask', async (req, res, next) => {
  try {
    const body = z.object({ question: z.string().trim().min(3).max(300) }).parse(req.body);
    res.json(await askCopilot(body.question, req.user!.id));
  } catch (err) { next(err); }
});
opsRouter.get('/copilot/history', async (req, res, next) => {
  try { res.json({ items: await copilotHistory(req.user!.id) }); } catch (err) { next(err); }
});
opsRouter.get('/summaries/daily', async (req, res, next) => {
  try { res.json(await getSummary(String(req.query.date ?? istDate(new Date(), 1)))); } catch (err) { next(err); }
});

opsRouter.get('/settings/kite-mode', async (_req, res, next) => {
  try { res.json(await getKite()); } catch (err) { next(err); }
});
opsRouter.put('/settings/kite-mode', requireRoles('admin'), async (req, res, next) => {
  try { res.json(await putKite(kiteInput.parse(req.body), req.user!.id)); } catch (err) { next(err); }
});

const hubQuery = z.object({ hub_id: z.string().optional() });
opsRouter.get('/riders', async (req,res,next) => {
  try { res.json(await riders(hubQuery.parse(req.query).hub_id)); } catch(err){next(err);}
});
opsRouter.get('/dispatch/summary', async (req,res,next) => {
  try { res.json(await summary(hubQuery.parse(req.query).hub_id)); } catch(err){next(err);}
});
opsRouter.get('/settings/delivery-modes', async (_req,res,next) => {
  try { res.json(await modes()); } catch(err){next(err);}
});
opsRouter.put('/settings/delivery-modes', async (req,res,next) => {
  try { res.json(await changeModes(modeInput.parse(req.body),req.user!.id)); } catch(err){next(err);}
});
