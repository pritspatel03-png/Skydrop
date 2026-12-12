import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../lib/errors.js';
import { langFrom } from '../../lib/lang.js';
import {
  listHubOrders, acceptHubOrder, rejectHubOrder, hubPickList, packedHubOrder, loadedHubOrder,
} from '../../services/hubOrders.js';

export const hubRouter = Router();

// Hub-staff (or admin) only; customers/dispatchers get NOT_HUB_STAFF.
hubRouter.use(requireAuth, (req, _res, next) => {
  const u = req.user!;
  if (u.role === 'admin') return next();
  if (u.role !== 'hub_staff' || !u.hubId) return next(new AppError(403, 'NOT_HUB_STAFF', 'Hub staff only'));
  next();
});

hubRouter.get('/orders', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : 'new';
    res.json(await listHubOrders(req.user!, status));
  } catch (err) { next(err); }
});

hubRouter.post('/orders/:id/accept', async (req, res, next) => {
  try {
    res.json(await acceptHubOrder(req.user!, req.params.id));
  } catch (err) { next(err); }
});

const rejectSchema = z.object({
  reason: z.enum(['out_of_stock', 'prescription_invalid', 'hub_closing', 'other']),
  note: z.string().max(500).nullish(),
});
hubRouter.post('/orders/:id/reject', validateBody(rejectSchema), async (req, res, next) => {
  try {
    const { reason, note } = req.body as z.infer<typeof rejectSchema>;
    res.json(await rejectHubOrder(req.user!, req.params.id, reason, note ?? undefined));
  } catch (err) { next(err); }
});

hubRouter.get('/orders/:id/pick-list', async (req, res, next) => {
  try {
    res.json(await hubPickList(req.user!, req.params.id, langFrom(req)));
  } catch (err) { next(err); }
});

const packedSchema = z.object({
  measured_weight_g: z.number().int().nonnegative(),
  picked_product_ids: z.array(z.string().min(1)),
});
hubRouter.post('/orders/:id/packed', validateBody(packedSchema), async (req, res, next) => {
  try {
    const { measured_weight_g, picked_product_ids } = req.body as z.infer<typeof packedSchema>;
    res.json(await packedHubOrder(req.user!, req.params.id, measured_weight_g, picked_product_ids));
  } catch (err) { next(err); }
});

const loadedSchema = z.object({ drone_id: z.string().min(1), box_qr: z.string().min(1) });
hubRouter.post('/orders/:id/loaded', validateBody(loadedSchema), async (req, res, next) => {
  try {
    const { drone_id, box_qr } = req.body as z.infer<typeof loadedSchema>;
    res.json(await loadedHubOrder(req.user!, req.params.id, drone_id, box_qr));
  } catch (err) { next(err); }
});
