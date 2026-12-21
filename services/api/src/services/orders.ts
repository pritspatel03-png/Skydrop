import { scoreOrder } from './risk.js';
import { checkRx } from './rxGate.js';
import crypto from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { newId } from '../lib/ids.js';
import type { Lang } from '../lib/lang.js';
import { quoteCart, gstPaise } from './cart.js';
import { collectionCode } from '../lib/handoffCode.js';
import { onOrderPaid } from './dispatch.js';

const nameCol = { en: 'nameEn', gu: 'nameGu', hi: 'nameHi' } as const;

// 4-digit handoff OTP, stored only as salt:sha256 (plain revealed via /handoff later).
function hashOtp(otp: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.createHash('sha256').update(salt + otp).digest('hex')}`;
}

function blockingToError(reasons: string[]): never | void {
  if (reasons.some((r) => ['WEATHER_HOLD', 'KITE_MODE', 'HUB_CLOSED', 'SERVICE_ON_HOLD'].includes(r))) {
    throw new AppError(503, 'SERVICE_ON_HOLD', 'Deliveries are on hold', {
      reason: reasons.find((r) => ['WEATHER_HOLD', 'KITE_MODE', 'HUB_CLOSED', 'SERVICE_ON_HOLD'].includes(r)),
    });
  }
  if (reasons.includes('QTY_ABOVE_MAX')) throw new AppError(422, 'QTY_ABOVE_MAX', 'Product quantity exceeds the order limit');
  if (reasons.includes('OVER_PAYLOAD')) throw new AppError(422, 'OVER_PAYLOAD', 'Order is too heavy for a drone');
  if (reasons.includes('BOX_TOO_LARGE')) throw new AppError(422, 'BOX_TOO_LARGE', 'An item is too large for a drone');
  if (reasons.includes('DROP_POINT_RESTRICTED')) throw new AppError(422, 'DROP_POINT_RESTRICTED', 'This drop point is not serviceable');
  if (reasons.includes('PRESCRIPTION_REQUIRED')) throw new AppError(422, 'PRESCRIPTION_REQUIRED', 'A prescription is required');
}

export interface CreateOrderBody {
  drop_point_id: string;
  items: { product_id: string; qty: number }[];
  priority: boolean;
  payment_method: 'card' | 'demo';
  prescription_file_id?: string | null;
  notes?: string | null;
}

export async function createOrder(userId: string, idempotencyKey: string | undefined, body: CreateOrderBody, lang: Lang) {
  if (!idempotencyKey) throw new AppError(400, 'MISSING_IDEMPOTENCY_KEY', 'Idempotency-Key header is required');

  const existing = await prisma.order.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey } } });
  if (existing) return { status: 200, body: await buildResponse(existing.id, lang) };

  const quote = await quoteCart({ dropPointId: body.drop_point_id, items: body.items, priority: body.priority, lang });
  await checkRx(userId, quote.hub_id, body.prescription_file_id, body.items.map(i => ({ productId: i.product_id, qty: i.qty })));
  blockingToError(quote.blocking_reasons.filter(r => r !== 'PRESCRIPTION_REQUIRED'));

  // Collapse duplicate product rows to a single reservation per product.
  const qtyByProduct = new Map<string, number>();
  for (const i of body.items) qtyByProduct.set(i.product_id, (qtyByProduct.get(i.product_id) ?? 0) + i.qty);

  const paid = body.payment_method === 'demo';
  const orderId = newId('ord');
  const otp = collectionCode(orderId);

  try {
    await prisma.$transaction(async (tx) => {
      if (body.prescription_file_id) {
        const linked = await tx.prescription.updateMany({ where: { id: body.prescription_file_id, orderId: null, status: 'approved', userId }, data: { orderId } });
        if (!linked.count) throw new AppError(409,'PRESCRIPTION_USED','Prescription already linked');
      }
      const short: { product_id: string; available_qty: number }[] = [];
      for (const [productId, qty] of qtyByProduct) {
        const rows = await tx.$queryRawUnsafe<{ quantity: number; reserved: number }[]>(
          `SELECT quantity, reserved FROM inventory WHERE "hubId"=$1 AND "productId"=$2 FOR UPDATE`,
          quote.hub_id, productId,
        );
        const available = rows.length ? rows[0].quantity - rows[0].reserved : 0;
        if (available < qty) short.push({ product_id: productId, available_qty: Math.max(available, 0) });
      }
      if (short.length) throw new AppError(409, 'STOCK_CHANGED', 'Stock changed while placing the order', { lines: short });

      for (const [productId, qty] of qtyByProduct) {
        await tx.$executeRawUnsafe(
          `UPDATE inventory SET reserved = reserved + $3 WHERE "hubId"=$1 AND "productId"=$2`,
          quote.hub_id, productId, qty,
        );
      }

      await tx.order.create({
        data: {
          id: orderId, userId, hubId: quote.hub_id, dropPointId: body.drop_point_id,
          mode: quote.estimate.mode, etaSource: quote.estimate.source,
          promiseP10Min: quote.estimate.eta_range_min[0], promiseP90Min: quote.estimate.eta_range_min[1],
          promiseP50Min: quote.estimate.eta_p50_min, promiseBy: new Date(quote.estimate.promise_by),
          status: paid ? 'paid' : 'placed', priority: body.priority,
          subtotalPaise: quote.subtotal_paise, deliveryFeePaise: quote.delivery_fee_paise,
          priorityFeePaise: quote.priority_fee_paise, totalPaise: quote.total_paise,
          totalWeightG: quote.total_weight_g, paymentMethod: body.payment_method,
          paymentStatus: paid ? 'paid' : 'pending', otpHash: hashOtp(otp),
          prescriptionFileId: body.prescription_file_id ?? null, notes: body.notes ?? null, idempotencyKey,
        },
      });
      await tx.orderItem.createMany({
        data: quote.lines.map((l) => ({
          orderId, productId: l.product_id, qty: l.qty, unitPricePaise: l.unit_price_paise, weightG: l.weight_g,
        })),
      });
      await tx.orderEvent.createMany({
        data: [
          { orderId, status: 'placed' as const, actorType: 'system' as const, note: null },
          ...(paid ? [{ orderId, status: 'paid' as const, actorType: 'system' as const, note: 'demo payment' }] : []),
        ],
      });
      await tx.inventoryMovement.createMany({
        data: [...qtyByProduct].map(([productId, qty]) => ({
          hubId: quote.hub_id, productId, delta: qty, reason: 'order_reserve' as const, refOrderId: orderId,
        })),
      });
    });
  } catch (err) {
    // Concurrent request with the same Idempotency-Key won the unique race.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      const dup = await prisma.order.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey } } });
      if (dup) return { status: 200, body: await buildResponse(dup.id, lang) };
    }
    throw err;
  }

  void scoreOrder(orderId); // S7-ML-05

  // Demo payment is already 'paid' -> hand to dispatch (fire-and-forget).
  if (paid) void onOrderPaid(orderId).catch(() => undefined);

  return { status: 201, body: await buildResponse(orderId, lang) };
}

async function buildResponse(orderId: string, lang: Lang) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId }, include: { items: { include: { product: true } } },
  });
  const [drop] = await prisma.$queryRaw<{ id: string; name: string; lat: number; lng: number }[]>`
    SELECT id, name, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng
    FROM drop_points WHERE id = ${order.dropPointId}`;
  const [dist] = await prisma.$queryRaw<{ m: number }[]>`
    SELECT ST_Distance(h.location, d.location) AS m
    FROM hubs h, drop_points d WHERE h.id = ${order.hubId} AND d.id = ${order.dropPointId}`;

  return {
    id: order.id, status: order.status, hub_id: order.hubId,
    drop_point: { id: drop.id, name: drop.name, location: { lat: drop.lat, lng: drop.lng } },
    items: order.items.map((it) => ({
      product_id: it.productId,
      name: (it.product[nameCol[lang]] as string) || it.product.nameEn,
      qty: it.qty, unit_price_paise: it.unitPricePaise,
    })),
    totals: {
      subtotal_paise: order.subtotalPaise, gst_paise: gstPaise(order.subtotalPaise),
      delivery_fee_paise: order.deliveryFeePaise,
      priority_fee_paise: order.priorityFeePaise, total_paise: order.totalPaise,
    },
    total_weight_g: order.totalWeightG,
    payment: { status: order.paymentStatus, method: order.paymentMethod },
    estimate: { mode: order.mode, source: order.etaSource, eta_range_min: [order.promiseP10Min, order.promiseP90Min],
      eta_p50_min: order.promiseP50Min, promise_by: order.promiseBy, drone_eta_min: Math.round((dist ? Number(dist.m) : 0) / (15 * 60) + 4) },
    created_at: order.createdAt.toISOString(),
  };
}
