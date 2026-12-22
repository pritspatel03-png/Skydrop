import { consume } from './batches.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import type { AuthUser } from '../middleware/auth.js';
import { assertOrderAccess } from '../middleware/rbac.js';
import { collectionCode, qrPayload, verifyQr, codeMatches } from '../lib/handoffCode.js';
import { publish } from '../lib/events.js';
import { rateLimit } from '../lib/ratelimit.js';

const HANDOFF_FROM = new Set(['in_flight', 'arrived', 'delivered', 'failed']);
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 10;

export async function getHandoff(user: AuthUser, orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { dropPoint: { select: { id: true, name: true } } },
  });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order);
  if (!HANDOFF_FROM.has(order.status)) {
    throw new AppError(409, 'HANDOFF_NOT_READY', 'The collection code is available once the drone is on the way');
  }
  const state =
    order.status === 'delivered' ? 'collected' : order.status === 'failed' ? 'expired' : order.status === 'arrived' ? 'ready_to_collect' : 'waiting';
  const expiresAt = order.arrivedAt ? new Date(order.arrivedAt.getTime() + 60 * 60_000).toISOString() : null;
  return {
    order_id: order.id,
    otp: collectionCode(order.id),
    qr_payload: qrPayload(order.id),
    drop_point: { id: order.dropPoint.id, name: order.dropPoint.name },
    locker_slot: order.lockerSlot,
    state,
    expires_at: expiresAt,
  };
}

import { recordMetrics } from './compare.js';

async function deliver(order: { id: string; hubId: string }) {
  const items = await prisma.orderItem.findMany({ where: { orderId: order.id } });
  const byProduct = new Map<string, number>();
  for (const it of items) byProduct.set(it.productId, (byProduct.get(it.productId) ?? 0) + it.qty);
  const deliveredAt = new Date();
  await prisma.$transaction(async (tx) => {
    for (const [productId, qty] of byProduct) {
      await tx.$executeRawUnsafe(
        `UPDATE inventory SET quantity = GREATEST(quantity - $3, 0), reserved = GREATEST(reserved - $3, 0) WHERE "hubId"=$1 AND "productId"=$2`,
        order.hubId, productId, qty,
      );
      await consume(tx, order.hubId, productId, qty);
    }
    await tx.inventoryMovement.createMany({
      data: [...byProduct].map(([productId, qty]) => ({ hubId: order.hubId, productId, delta: -qty, reason: 'order_ship' as const, refOrderId: order.id })),
    });
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'delivered', deliveredAt, lockerSlot: null, otpAttempts: 0, otpLockedUntil: null },
    });
    await tx.orderEvent.create({ data: { orderId: order.id, status: 'delivered', actorType: 'system', note: 'collected' } });
  });
  await publish(`order:${order.id}`, { type: 'order_status', order_id: order.id, status: 'delivered', at: deliveredAt.toISOString() });
  void recordMetrics(order.id); // S8-BE-01
  return deliveredAt;
}

export async function openLocker(dropPointId: string, input: { otp?: string; qr_payload?: string }) {
  // Resolve the target order.
  let target = null as Awaited<ReturnType<typeof prisma.order.findFirst>> | null;
  if (input.qr_payload) {
    const orderId = verifyQr(input.qr_payload);
    if (!orderId) throw new AppError(422, 'INVALID_OTP', 'QR code is invalid', { attempts_left: MAX_ATTEMPTS });
    target = await prisma.order.findFirst({ where: { id: orderId, dropPointId, status: 'arrived' } });
    if (!target) throw new AppError(409, 'NOTHING_TO_COLLECT', 'Nothing to collect here');
  } else if (input.otp) {
    const arrived = await prisma.order.findMany({ where: { dropPointId, status: 'arrived' }, orderBy: { arrivedAt: 'desc' } });
    if (!arrived.length) throw new AppError(409, 'NOTHING_TO_COLLECT', 'Nothing to collect here');
    const match = arrived.find((o) => codeMatches(o.id, input.otp!));
    if (match) {
      target = match;
    } else {
      // Wrong code: at most 20 a day per drop point, whichever order the guess is counted against.
      await rateLimit(`locker:wrong:${dropPointId}`, 20, 86400);
      // Then count the attempt against the most recent arrived order.
      target = arrived[0];
      if (target.otpLockedUntil && target.otpLockedUntil > new Date()) {
        throw new AppError(423, 'LOCKED_TOO_MANY_ATTEMPTS', 'Too many wrong codes. Try again later.');
      }
      const attempts = target.otpAttempts + 1;
      if (attempts >= MAX_ATTEMPTS) {
        await prisma.order.update({ where: { id: target.id }, data: { otpAttempts: attempts, otpLockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } });
        throw new AppError(423, 'LOCKED_TOO_MANY_ATTEMPTS', 'Too many wrong codes. Locked for 10 minutes.');
      }
      await prisma.order.update({ where: { id: target.id }, data: { otpAttempts: attempts } });
      throw new AppError(422, 'INVALID_OTP', 'Wrong code', { attempts_left: MAX_ATTEMPTS - attempts });
    }
  } else {
    throw new AppError(422, 'INVALID_OTP', 'Provide an OTP or QR payload', { attempts_left: MAX_ATTEMPTS });
  }

  if (target.otpLockedUntil && target.otpLockedUntil > new Date()) {
    throw new AppError(423, 'LOCKED_TOO_MANY_ATTEMPTS', 'Too many wrong codes. Try again later.');
  }
  const slot = target.lockerSlot;
  const deliveredAt = await deliver(target);
  return { order_id: target.id, slot, opened: true, order_status: 'delivered', delivered_at: deliveredAt.toISOString() };
}

export async function rateOrder(user: AuthUser, orderId: string, stars: number, comment?: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { userId: true, hubId: true, status: true } });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order);
  if (order.status !== 'delivered') throw new AppError(409, 'ORDER_NOT_DELIVERED', 'You can rate an order once it is delivered');
  const existing = await prisma.rating.findUnique({ where: { orderId } });
  if (existing) throw new AppError(409, 'ALREADY_RATED', 'This order is already rated');
  await prisma.rating.create({ data: { orderId, stars, comment: comment ?? null } });
  return { order_id: orderId, stars };
}
