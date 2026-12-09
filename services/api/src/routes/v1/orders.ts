import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { requireAuth } from '../../middleware/auth.js';
import { langFrom } from '../../lib/lang.js';
import { createOrder } from '../../services/orders.js';
import { getOrder, myOrders, orderTimeline, cancelOrder } from '../../services/orderOps.js';
import { getHandoff, rateOrder } from '../../services/handoff.js';

export const ordersRouter = Router();

const schema = z.object({
  drop_point_id: z.string().min(1),
  items: z.array(z.object({ product_id: z.string().min(1), qty: z.number().int().positive() })).min(1),
  priority: z.boolean().default(false),
  payment_method: z.enum(['card', 'demo']),
  prescription_file_id: z.string().nullish(),
  notes: z.string().max(500).nullish(),
});

ordersRouter.post('/orders', requireAuth, validateBody(schema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof schema>;
    const result = await createOrder(req.user!.id, req.header('idempotency-key'), body, langFrom(req));
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
});

ordersRouter.get('/me/orders', requireAuth, async (req, res, next) => {
  try {
    let limit = Number(req.query.limit ?? 20);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) limit = 20;
    const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;
    res.json(await myOrders(req.user!.id, limit, cursor));
  } catch (err) {
    next(err);
  }
});

ordersRouter.get('/orders/:id', requireAuth, async (req, res, next) => {
  try {
    res.json(await getOrder(req.user!, req.params.id, langFrom(req)));
  } catch (err) {
    next(err);
  }
});

ordersRouter.get('/orders/:id/timeline', requireAuth, async (req, res, next) => {
  try {
    res.json(await orderTimeline(req.user!, req.params.id));
  } catch (err) {
    next(err);
  }
});

const cancelSchema = z.object({
  reason: z.enum(['ordered_by_mistake', 'too_slow', 'changed_mind', 'other']),
});

ordersRouter.post('/orders/:id/cancel', requireAuth, validateBody(cancelSchema), async (req, res, next) => {
  try {
    res.json(await cancelOrder(req.user!, req.params.id, (req.body as z.infer<typeof cancelSchema>).reason));
  } catch (err) {
    next(err);
  }
});

ordersRouter.get('/orders/:id/handoff', requireAuth, async (req, res, next) => {
  try {
    res.json(await getHandoff(req.user!, req.params.id));
  } catch (err) {
    next(err);
  }
});

const ratingSchema = z.object({ stars: z.number().int().min(1).max(5), comment: z.string().max(300).optional() });

ordersRouter.post('/orders/:id/rating', requireAuth, validateBody(ratingSchema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof ratingSchema>;
    res.status(201).json(await rateOrder(req.user!, req.params.id, body.stars, body.comment));
  } catch (err) {
    next(err);
  }
});
