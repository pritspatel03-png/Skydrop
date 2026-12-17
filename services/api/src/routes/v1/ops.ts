import { Router } from 'express';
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

opsRouter.get('/kpis', async (req, res, next) => {
  try {
    res.json(await kpis(req.query.date as string | undefined, req.query.hub_id as string | undefined));
  } catch (err) {
    next(err);
  }
});
