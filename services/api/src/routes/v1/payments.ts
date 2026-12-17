import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { createIntent } from '../../services/payments.js';

// S5-BE-02: create a Stripe PaymentIntent for an order (customer pays in-app).
export const paymentsRouter = Router();

paymentsRouter.post('/payments/stripe/intent', requireAuth, async (req, res, next) => {
  try {
    const orderId = (req.body as { order_id?: string } | undefined)?.order_id ?? '';
    res.json(await createIntent(orderId, req.user!.id));
  } catch (err) {
    next(err);
  }
});
