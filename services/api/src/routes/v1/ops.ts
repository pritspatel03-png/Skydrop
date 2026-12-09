import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/rbac.js';
import { fleetDrones, fleetFlights, opsOrders, kpis } from '../../services/ops.js';

// Ops surfaces are dispatcher/admin only (hub staff are scoped elsewhere).
export const opsRouter = Router();
opsRouter.use(requireAuth, requireRoles('dispatcher', 'admin'));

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
