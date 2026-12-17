import Stripe from 'stripe';
import { config } from './config.js';

// S5-BE-02: a single Stripe client (test mode). Null when no key is configured, so
// the API still boots for non-payment work and tests that stub the webhook.
export const stripe: Stripe | null = config.STRIPE_SECRET_KEY
  ? new Stripe(config.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' as Stripe.LatestApiVersion })
  : null;

export function requireStripe(): Stripe {
  if (!stripe) throw new Error('Stripe is not configured (STRIPE_SECRET_KEY missing)');
  return stripe;
}
