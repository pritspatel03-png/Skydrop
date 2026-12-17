import { Router } from 'express';
import { constructEvent, handleEvent } from '../services/payments.js';

// S5-BE-02: Stripe webhook. Mounted with express.raw (before express.json) so the
// signature can be verified against the exact bytes Stripe sent.
export const stripeWebhookRouter = Router();

stripeWebhookRouter.post('/', async (req, res, next) => {
  try {
    const event = constructEvent(req.body as Buffer, req.header('stripe-signature'));
    await handleEvent(event); // idempotent by event id
    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});
