// S5-BE-02: Stripe card payments (test mode). The server never trusts the app for
// 'paid' — only the webhook marks an order paid. Card data never touches us (the
// Payment Sheet collects it). We never log card data or full payloads.
import type Stripe from 'stripe';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { stripe, requireStripe } from '../lib/stripe.js';
import { logger } from '../lib/logger.js';
import { publish } from '../lib/events.js';
import { onOrderPaid } from './dispatch.js';
import { rentWebhook } from './rent.js';

export interface IntentResult {
  payment_intent_id: string; client_secret: string | null;
  publishable_key: string; amount: number; currency: string;
}

export async function createIntent(orderId: string, userId: string): Promise<IntentResult> {
  if (typeof orderId !== 'string' || !orderId) throw new AppError(422, 'INVALID_ORDER', 'Order ID required');
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== userId) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  if (order.paymentStatus === 'paid') throw new AppError(409, 'ALREADY_PAID', 'Order is already paid');
  if (order.status === 'cancelled') throw new AppError(409, 'ORDER_CANCELLED', 'Order is cancelled');

  if (order.status !== 'placed' || order.paymentMethod !== 'card') throw new AppError(409,'INVALID_STATUS','Order cannot be paid');
  if (!config.STRIPE_SECRET_KEY.startsWith('sk_test_') || !config.STRIPE_PUBLISHABLE_KEY.startsWith('pk_test_') || !config.STRIPE_WEBHOOK_SECRET)
    throw new AppError(503,'STRIPE_UNAVAILABLE','Test payments are not configured');
  try {
    const pi = await requireStripe().paymentIntents.create(
      {
        amount: order.totalPaise, currency: config.STRIPE_CURRENCY,
        metadata: { order_id: orderId },
        automatic_payment_methods: { enabled: true },
      },
      { idempotencyKey: `order_${orderId}` },
    );
    await prisma.payment.upsert({
      where: { id: `pay_pi_${pi.id}` },
      create: { id: `pay_pi_${pi.id}`, orderId, provider: 'stripe', providerPaymentIntentId: pi.id,
        amountPaise: order.totalPaise, currency: config.STRIPE_CURRENCY, status: pi.status },
      update: { status: pi.status },
    });
    return { payment_intent_id: pi.id, client_secret: pi.client_secret,
      publishable_key: config.STRIPE_PUBLISHABLE_KEY, amount: order.totalPaise, currency: config.STRIPE_CURRENCY };
  } catch (err) {
    const se = err as Stripe.errors.StripeError;
    logger.error({ orderId, stripe_code: se.code }, 'stripe intent failed'); // no payload/card data
    throw new AppError(502, 'PAYMENT_PROVIDER_ERROR', 'Payment provider error', { stripe_code: se.code });
  }
}

/** Verify + parse a raw webhook body. Throws AppError 400 SIGNATURE_INVALID. */
export function constructEvent(rawBody: Buffer | string, signature: string | undefined): Stripe.Event {
  try {
    if (!config.STRIPE_WEBHOOK_SECRET) throw new Error('Missing webhook secret');
    return requireStripe().webhooks.constructEvent(rawBody, signature ?? '', config.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw new AppError(400, 'SIGNATURE_INVALID', 'Stripe signature verification failed');
  }
}

/** Idempotent by event id: a replayed event changes nothing the second time. */
export async function handleEvent(event: Stripe.Event): Promise<void> {
  if (event.type !== 'payment_intent.succeeded' && event.type !== 'payment_intent.payment_failed'
      && event.type !== 'charge.refunded') return;
  const obj = event.data.object;
  if (obj.metadata?.booking_id) return rentWebhook(event);
  const orderId = obj.metadata?.order_id;
  if (!orderId) return;
  const refund = obj.object === 'charge';
  const intentId = refund ? (typeof obj.payment_intent === 'string' ? obj.payment_intent : obj.payment_intent?.id) : obj.id;
  const success = event.type === 'payment_intent.succeeded';
  const part = refund && !obj.refunded;
  const status = refund ? (part ? 'part_refunded' : 'refunded') : success ? 'succeeded' : 'failed';
  const outcome = await prisma.$transaction(async tx => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order || order.paymentMethod !== 'card' || order.totalPaise !== obj.amount ||
        obj.currency !== config.STRIPE_CURRENCY || (success && !refund && obj.amount_received !== order.totalPaise)
        || (refund && !(obj.amount_refunded > 0 || obj.refunded))) return;
    const receipt = await tx.payment.createMany({ skipDuplicates: true, data: [{
      id: 'pay_' + event.id, eventId: event.id, orderId, status, providerPaymentIntentId: intentId,
      // For a refund, store what was actually sent back.
      providerChargeId: refund ? obj.id : null, amountPaise: refund ? obj.amount_refunded ?? obj.amount : obj.amount, currency: obj.currency,
    }] });
    if (!receipt.count) return;
    if (refund) {
      await tx.order.update({ where: { id: orderId }, data: { paymentStatus: part ? 'part_refunded' : 'refunded' } });
      return;
    }
    const changed = await tx.order.updateMany({
      where: { id: orderId, status: 'placed', paymentStatus: { in: ['pending', 'failed'] } },
      data: success ? { status: 'paid', paymentStatus: 'paid' } : { paymentStatus: 'failed' },
    });
    if (!success) return;
    if (!changed.count) {
      const current = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
      if (current.status === 'cancelled' && current.paymentStatus !== 'refunded') {
        await tx.order.update({ where: { id: orderId }, data: { paymentStatus: 'paid' } });
        return 'refund';
      }
      return;
    }
    await tx.orderEvent.create({ data: { orderId, status: 'paid', actorType: 'system', note: 'stripe payment' } });
    return 'dispatch';
  });
  if (outcome === 'refund') await refundOrder(orderId);
  if (outcome === 'dispatch') {
    await publish('order:' + orderId, { type: 'order_status', order_id: orderId, status: 'paid', at: new Date().toISOString() });
    void onOrderPaid(orderId).catch(() => logger.error({ orderId }, 'dispatch failed'));
  }
}

/** Refund a paid order (test mode) when it is cancelled/rejected. */
export async function refundOrder(orderId: string): Promise<void> {
  if (!stripe) return;
  const pay = await prisma.payment.findFirst({
    where: { orderId, status: 'succeeded', providerPaymentIntentId: { not: null } },
    orderBy: { createdAt: 'desc' },
  });
  if (!pay?.providerPaymentIntentId) return;
  await stripe.refunds.create({ payment_intent: pay.providerPaymentIntentId }, { idempotencyKey: 'refund_' + orderId });
}

/** Sweep: cancel unpaid orders older than UNPAID_CANCEL_MIN and release stock. */
export async function cancelStaleUnpaidOrders(): Promise<number> {
  const cutoff = new Date(Date.now() - config.UNPAID_CANCEL_MIN * 60_000);
  const stale = await prisma.order.findMany({
    where: { status: 'placed', paymentStatus: { in: ['pending', 'failed'] }, createdAt: { lt: cutoff } },
    include: { items: true },
  });
  let count = 0;
  for (const order of stale) {
    // Mirror cancelOrder's release (reserved -= qty + an order_release movement),
    // but as a system actor with no user.
    const cancelled = await prisma.$transaction(async (tx) => {
      const claim = await tx.order.updateMany({
        where: { id: order.id, status: 'placed', paymentStatus: { in: ['pending', 'failed'] } },
        data: { status: 'cancelled', cancelReason: 'unpaid_timeout', cancelledAt: new Date() },
      });
      if (!claim.count) return false;
      const byProduct = new Map<string, number>();
      for (const it of order.items) byProduct.set(it.productId, (byProduct.get(it.productId) ?? 0) + it.qty);
      for (const [productId, qty] of byProduct) {
        await tx.$executeRawUnsafe(
          `UPDATE inventory SET reserved = GREATEST(reserved - $3, 0) WHERE "hubId"=$1 AND "productId"=$2`,
          order.hubId, productId, qty,
        );
      }
      await tx.inventoryMovement.createMany({
        data: [...byProduct].map(([productId, qty]) => ({
          hubId: order.hubId, productId, delta: -qty, reason: 'order_release' as const, refOrderId: order.id,
        })),
      });
      await tx.orderEvent.create({ data: { orderId: order.id, status: 'cancelled', actorType: 'system', note: 'auto-cancel: unpaid 15 min' } });
      return true;
    });
    if (cancelled) count++;
  }
  return count;
}

export function startUnpaidSweep(): NodeJS.Timeout {
  return setInterval(() => void (async () => {
    await cancelStaleUnpaidOrders();
    const pending = await prisma.order.findMany({
      where: { status: 'cancelled', paymentMethod: 'card', paymentStatus: 'paid' },
    });
    for (const order of pending) await refundOrder(order.id).catch(() => logger.warn({ orderId: order.id }, 'refund pending'));
  })().catch(() => logger.error('payment sweep failed')), 60_000);
}
