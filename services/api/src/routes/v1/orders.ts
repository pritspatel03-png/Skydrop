import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { requireAuth } from '../../middleware/auth.js';
import { langFrom } from '../../lib/lang.js';
import { createOrder } from '../../services/orders.js';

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
