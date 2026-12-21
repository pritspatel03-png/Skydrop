import { assertInDate, fefo } from './batches.js';
import { publish } from '../lib/events.js';
import { checkRx } from './rxGate.js';
import { signedFile } from './rxStorage.js';
import { refundOrder } from './payments.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import type { AuthUser } from '../middleware/auth.js';
import { assertOrderAccess } from '../middleware/rbac.js';
import type { Lang } from '../lib/lang.js';
import { canFinish, chooseDrone } from './droneChoice.js';
import { assignDroneAtAccept, releaseAssignedDrone, launchAssignedFlight } from './dispatch.js';
import { publishHubOrder } from './hubEvents.js';

const nameCol = { en: 'nameEn', gu: 'nameGu', hi: 'nameHi' } as const;
export const PACK_TOLERANCE_G = 50; // default weight tolerance (ticket S3-BE-02)

// Expected packed weight = sum(product weight x qty) for the order's items. Used
// by both the pick list and the packed weight check so they always agree.
async function expectedWeightG(orderId: string): Promise<number> {
  const [row] = await prisma.$queryRawUnsafe<{ g: number | null }[]>(
    `SELECT COALESCE(SUM(p."weightG" * oi.qty), 0)::int AS g
     FROM order_items oi JOIN products p ON p.id = oi."productId" WHERE oi."orderId" = $1`, orderId);
  return Number(row?.g ?? 0);
}

// GET list status filter -> order statuses shown.
const STATUS_FILTER: Record<string, string[]> = {
  new: ['paid'],
  packing: ['accepted', 'packing'],
  ready: ['ready'],
  in_flight: ['in_flight', 'arrived'],
};

function hubOf(user: AuthUser): string {
  // admin may pass through; for hub_staff the hub comes from their token.
  if (!user.hubId && user.role !== 'admin') {
    throw new AppError(403, 'NOT_HUB_STAFF', 'Hub staff only');
  }
  return user.hubId ?? '';
}

async function loadHubOrder(user: AuthUser, orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order); // throws 403 WRONG_HUB for other hubs
  return order;
}

export async function listHubOrders(user: AuthUser, statusKey: string) {
  const hubId = hubOf(user);
  const key = statusKey in STATUS_FILTER ? statusKey : 'new';
  const where = { hubId, status: { in: STATUS_FILTER[key] as never[] } };
  const rows = await prisma.order.findMany({
    where,
    orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    include: { _count: { select: { items: true } }, dropPoint: { select: { name: true } } },
  });
  // Assigned drone (from a planned/in-progress flight) per order.
  const ids = rows.map((o) => o.id);
  const flights = ids.length
    ? await prisma.$queryRawUnsafe<{ orderId: string; id: string; name: string; batteryPct: number }[]>(
        `SELECT f."orderId", d.id, d.name, d."batteryPct"
         FROM flights f JOIN drones d ON d.id=f."droneId"
         WHERE f."orderId" = ANY($1) AND f.status IN ('planned','in_progress')`, ids)
    : [];
  const droneByOrder = new Map(flights.map((f) => [f.orderId, f]));
  const now = Date.now();

  const counts: Record<string, number> = { new: 0, packing: 0, ready: 0, in_flight: 0 };
  for (const [k, statuses] of Object.entries(STATUS_FILTER)) {
    counts[k] = await prisma.order.count({ where: { hubId, status: { in: statuses as never[] } } });
  }

  return {
    items: rows.map((o) => {
      const d = droneByOrder.get(o.id);
      return {
        id: o.id,
        created_at: o.createdAt.toISOString(),
        age_min: Math.max(0, Math.round((now - o.createdAt.getTime()) / 60000)),
        status: o.status,
        priority: o.priority,
        items_count: o._count.items,
        total_weight_g: o.totalWeightG,
        drop_point_name: o.dropPoint?.name ?? null,
        assigned_drone: d ? { id: d.id, name: d.name, battery_pct: Number(d.batteryPct) } : null,
        needs_prescription: Boolean(o.prescriptionFileId),
      };
    }),
    counts,
  };
}

export async function acceptHubOrder(user: AuthUser, orderId: string) {
  const order = await loadHubOrder(user, orderId);
  if (order.status !== 'paid') throw new AppError(409, 'INVALID_STATUS', 'Only paid orders can be accepted');

  const drone = order.mode && order.mode !== 'drone' ? null : await assignDroneAtAccept(order.id, order.hubId, order.dropPointId, order.totalWeightG);
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: order.id }, data: { status: 'accepted', acceptedAt: new Date() } });
    await tx.orderEvent.create({
      data: { orderId: order.id, status: 'accepted', actorType: 'hub_staff', actorUserId: user.id,
              note: order.mode && order.mode !== 'drone' ? order.mode : drone ? `assigned ${drone.id}` : 'no drone free' },
    });
  });
  await publish('order:' + orderId,{ type: 'order_status', status: 'accepted', order_id: orderId });
  if (drone) await publishHubOrder('drone_assigned', order.id, { assigned_drone: drone });
  const ground = Boolean(order.mode && order.mode !== 'drone');
  const waitS = drone || ground ? null : (await chooseDrone(order.hubId, order.dropPointId, order.totalWeightG)).waitS;
  return {
    id: order.id,
    status: 'accepted',
    next_drone_eta_at: waitS === null ? null : new Date(Date.now() + waitS * 1000).toISOString(),
    assigned_drone: drone,
    queue_reason: drone || (order.mode && order.mode !== 'drone') ? null : 'NO_DRONE_WITH_ENOUGH_BATTERY',
  };
}

export async function rejectHubOrder(user: AuthUser, orderId: string, reason: string, note?: string) {
  const order = await loadHubOrder(user, orderId);
  if (!['paid', 'accepted', 'packing'].includes(order.status)) {
    throw new AppError(409, 'INVALID_STATUS', 'Order can no longer be rejected');
  }
  await releaseAssignedDrone(order.id);
  const wasPaid = order.paymentStatus === 'paid';
  await prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ status: string }[]>`SELECT status FROM orders WHERE id=${orderId} FOR UPDATE`;
    if (locked[0]?.status !== order.status) throw new AppError(409,'INVALID_STATUS','Refresh the order');
    const byProduct = new Map<string, number>();
    for (const it of order.items) byProduct.set(it.productId, (byProduct.get(it.productId) ?? 0) + it.qty);
    for (const [productId, qty] of byProduct) {
      await tx.$executeRawUnsafe(
        `UPDATE inventory SET reserved = GREATEST(reserved - $3, 0) WHERE "hubId"=$1 AND "productId"=$2`,
        order.hubId, productId, qty);
    }
    await tx.inventoryMovement.createMany({
      data: [...byProduct].map(([productId, qty]) => ({
        hubId: order.hubId, productId, delta: -qty, reason: 'order_release' as const,
        refOrderId: order.id, actorUserId: user.id,
      })),
    });
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'cancelled', cancelReason: `${reason}${note ? `: ${note}` : ''}`,
              cancelledAt: new Date(), ...(wasPaid && order.paymentMethod === 'demo' ? { paymentStatus: 'refunded' as const } : {}) },
    });
    await tx.orderEvent.create({
      data: { orderId: order.id, status: 'cancelled', actorType: 'hub_staff', actorUserId: user.id, note: reason },
    });
  });
  if (wasPaid && order.paymentMethod === 'card') await refundOrder(order.id).catch(() => undefined); // sweep retries
  await publishHubOrder('cancelled', order.id);
  return { id: order.id, status: 'cancelled', refund: { status: wasPaid ? 'initiated' : 'not_needed' } };
}

export async function hubPickList(user: AuthUser, orderId: string, lang: Lang) {
  const order = await loadHubOrder(user, orderId);
  const items = await prisma.$queryRawUnsafe<
    { productId: string; name: string; qty: number; shelf: string | null; weightG: number }[]
  >(
    `SELECT oi."productId", p."${nameCol[lang]}" AS name, oi.qty, i.shelf, p."weightG"
     FROM order_items oi JOIN products p ON p.id=oi."productId"
     LEFT JOIN inventory i ON i."hubId"=$2 AND i."productId"=oi."productId"
     WHERE oi."orderId"=$1 ORDER BY i.shelf NULLS LAST`,
    order.id, order.hubId);
  const expected = items.reduce((s, it) => s + it.weightG * it.qty, 0);
  if (['accepted','packing'].includes(order.status))
    await checkRx(order.userId, order.hubId, order.prescriptionFileId, order.items, order.id);
  // Opening the pick list moves an accepted order into packing.
  if (order.status === 'accepted') {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id: order.id, status: 'accepted' }, data: { status: 'packing' } });
      await tx.orderEvent.create({ data: { orderId: order.id, status: 'packing', actorType: 'hub_staff', actorUserId: user.id } });
    });
    await publish('order:' + orderId,{ type: 'order_status', status: 'packing', order_id: orderId });
  }
  const batches = await prisma.inventoryBatch.findMany({
    where: { hubId: order.hubId, productId: { in: items.map((it) => it.productId) } },
  });
  const size = expected > 1500 ? 'M' : 'S';
  return {
    order_id: order.id,
    items: items.map((it) => ({ product_id: it.productId, name: it.name || it.productId, qty: it.qty, shelf: it.shelf ?? '—', weight_g: it.weightG,
      // S7-BE-04: which strips to take, earliest expiry first; expired ones are never listed.
      batches: fefo(batches.filter((b) => b.productId === it.productId), it.qty).picks.map((p) => ({
        batch_no: p.batch.batchNo, qty: p.qty, expiry_date: p.batch.expiryDate?.toISOString().slice(0, 10) ?? null,
      })),
    })),
    expected_weight_g: expected,
    tolerance_g: PACK_TOLERANCE_G,
    box: { size, qr_payload: `box:${order.id}` },
    prescription_url: order.prescriptionFileId ? await signedFile(order.prescriptionFileId) : null,
  };
}

import { coldBoxMissing } from './coldChain.js';

export async function packedHubOrder(
  user: AuthUser, orderId: string, measuredWeightG: number, pickedProductIds: string[],
) {
  const order = await loadHubOrder(user, orderId);
  if (!['accepted', 'packing'].includes(order.status)) {
    throw new AppError(409, 'INVALID_STATUS', 'Order is not being packed');
  }
  await checkRx(order.userId, order.hubId, order.prescriptionFileId, order.items, order.id);
  if (await coldBoxMissing(order.id)) throw new AppError(409, 'COLD_BOX_REQUIRED', 'Confirm the cold box and ice packs first');
  const required = [...new Set(order.items.map((it) => it.productId))];
  const picked = new Set(pickedProductIds);
  const missing = required.filter((id) => !picked.has(id));
  if (missing.length) {
    throw new AppError(422, 'ITEMS_NOT_PICKED', 'Not all items are picked', { missing_product_ids: missing });
  }
  const needed = new Map<string, number>();
  for (const it of order.items) needed.set(it.productId, (needed.get(it.productId) ?? 0) + it.qty);
  await assertInDate(order.hubId, needed);
  const expected = await expectedWeightG(order.id);
  if (Math.abs(measuredWeightG - expected) > PACK_TOLERANCE_G) {
    throw new AppError(422, 'WEIGHT_MISMATCH', 'Measured weight is out of tolerance',
      { expected_g: expected, measured_g: measuredWeightG, tolerance_g: PACK_TOLERANCE_G });
  }
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: order.id, status: order.status }, data: { status: 'ready' } });
    await tx.orderEvent.create({ data: { orderId: order.id, status: 'ready', actorType: 'hub_staff', actorUserId: user.id, note: `weighed ${measuredWeightG}g` } });
  });
  await publish('order:' + orderId,{ type: 'order_status', status: 'ready', order_id: orderId });
  return { id: order.id, status: 'ready', weight_check: 'pass' };
}

async function serviceOnHold(hubId: string): Promise<boolean> {
  const rows = await prisma.$queryRawUnsafe<{ n: number }[]>(
    `SELECT count(*)::int AS n FROM holds
     WHERE active = true AND (scope='city' OR (scope='hub' AND "hubId"=$1))
       AND "startsAt" <= now() AND ("endsAt" IS NULL OR "endsAt" > now())`, hubId);
  return (rows[0]?.n ?? 0) > 0;
}

export async function loadedHubOrder(user: AuthUser, orderId: string, droneId: string, boxQr: string) {
  const order = await loadHubOrder(user, orderId);
  if (await serviceOnHold(order.hubId)) {
    throw new AppError(503, 'SERVICE_ON_HOLD', 'Deliveries are on hold');
  }
  if (order.status !== 'ready') throw new AppError(409, 'INVALID_STATUS', 'Order is not ready to load');
  if (boxQr !== `box:${order.id}`) {
    throw new AppError(422, 'BOX_QR_MISMATCH', 'Scanned box does not match this order', { expected: `box:${order.id}`, scanned: boxQr });
  }
  // Drone must be the one assigned at accept, at this hub, free, charged, healthy.
  const [drone] = await prisma.$queryRawUnsafe<
    { id: string; status: string; batteryPct: number; maxPayloadG: number; health: string; hubId: string }[]
  >(`SELECT id, status, "batteryPct", "maxPayloadG", health, "hubId" FROM drones WHERE id=$1`, droneId);
  const [assigned] = await prisma.$queryRawUnsafe<{ droneId: string }[]>(
    `SELECT "droneId" FROM flights WHERE "orderId"=$1 AND status='planned' ORDER BY "createdAt" DESC LIMIT 1`, order.id);
  const weight = await expectedWeightG(order.id);
  // Re-check the trip with the packed weight and current wind.
  const enough = drone ? await canFinish(order, drone, weight) : false;
  const ready =
    drone &&
    assigned?.droneId === droneId &&
    drone.hubId === order.hubId &&
    ['idle', 'assigned'].includes(drone.status) &&
    drone.health === 'ok' &&
    enough &&
    drone.maxPayloadG >= weight;
  if (!ready) {
    throw new AppError(409, 'DRONE_NOT_READY', 'Drone is not ready for this order', {
      drone_id: droneId,
      reason: !drone ? 'not_found'
        : assigned?.droneId !== droneId ? 'not_assigned'
        : drone.hubId !== order.hubId ? 'not_at_hub'
        : !['idle', 'assigned'].includes(drone.status) ? 'busy'
        : drone.health !== 'ok' ? 'health'
        : !enough ? 'low_battery'
        : 'payload',
    });
  }

  const flight = await launchAssignedFlight(order.id, droneId);
  if (!flight) throw new AppError(409, 'DRONE_NOT_READY', 'No planned flight to launch', { drone_id: droneId });
  await prisma.orderEvent.create({
    data: { orderId: order.id, status: 'in_flight', actorType: 'hub_staff', actorUserId: user.id, note: `loaded on ${droneId}` },
  });
  return { id: order.id, status: 'in_flight', flight };
}
