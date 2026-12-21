import { chooseDrone } from './droneChoice.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import type { AuthUser } from '../middleware/auth.js';
import { assertOrderAccess } from '../middleware/rbac.js';
import type { Lang } from '../lib/lang.js';
import { publishHubOrder } from './hubEvents.js';
import { gstPaise } from './cart.js';
import { refundOrder } from './payments.js';

const nameCol = { en: 'nameEn', gu: 'nameGu', hi: 'nameHi' } as const;

export const STATUS_LABEL: Record<string, string> = {
  placed: 'Order placed',
  paid: 'Payment received',
  accepted: 'Hub is preparing',
  packing: 'Packing',
  ready: 'Ready for drone',
  in_flight: 'Drone on the way',
  arrived: 'Arrived at drop point',
  delivered: 'Collected',
  cancelled: 'Cancelled',
  failed: 'Delivery failed',
  on_hold: 'On hold',
};

const CANCELLABLE = new Set(['placed', 'paid', 'accepted', 'packing', 'ready']);
const HANDOFF_STATES = new Set(['in_flight', 'arrived']);

async function pointLatLng(table: 'hubs' | 'drop_points', id: string) {
  const [row] = await prisma.$queryRawUnsafe<{ name: string; lat: number; lng: number }[]>(
    `SELECT name, ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng FROM ${table} WHERE id = $1`,
    id,
  );
  return row;
}

async function flightBlock(orderId: string) {
  const [f] = await prisma.$queryRaw<
    { id: string; droneId: string; droneName: string; route: string | null; distanceKm: number | null; etaAt: Date | null }[]
  >`
    SELECT f.id, f."droneId", d.name AS "droneName",
           ST_AsGeoJSON(f.route) AS route, f."distanceKm",
           (f."startedAt" + make_interval(secs => f."plannedDurationS")) AS "etaAt"
    FROM flights f JOIN drones d ON d.id = f."droneId"
    WHERE f."orderId" = ${orderId} ORDER BY f."createdAt" DESC LIMIT 1`;
  if (!f) return null;
  return {
    id: f.id,
    drone_id: f.droneId,
    drone_name: f.droneName,
    route: f.route ? JSON.parse(f.route) : null,
    distance_km: f.distanceKm != null ? Number(f.distanceKm) : null,
    eta_at: f.etaAt ? f.etaAt.toISOString() : null,
  };
}

// S7-FE-05: what a packed drone order is waiting for.
async function batteryWait(order: { id: string; hubId: string; dropPointId: string; items: { qty: number; product: { weightG: number } }[] }) {
  const payloadG = order.items.reduce((n, it) => n + it.qty * it.product.weightG, 0);
  const choice = await chooseDrone(order.hubId, order.dropPointId, payloadG);
  if (choice.drone || !choice.next || choice.waitS === null) return null;
  const flightMin = Math.round(choice.distanceM / 900 + 4);
  const waitMin = Math.max(1, Math.ceil(choice.waitS / 60));
  const bikeMin = Math.round(choice.distanceM / 300 + 5);
  const at = (min: number) => new Date(Date.now() + min * 60000).toISOString();
  return {
    drone_name: choice.next.name,
    battery_pct: choice.next.batteryPct,
    needed_pct: choice.next.neededPct,
    wait_min: waitMin,
    takeoff_at: at(waitMin),
    arrive_from: at(waitMin + flightMin - 2),
    arrive_to: at(waitMin + flightMin + 6),
    bike_range_min: [Math.floor(bikeMin * 0.75), Math.ceil(bikeMin * 1.25)],
  };
}

export async function getOrder(user: AuthUser, orderId: string, lang: Lang) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } }, events: { orderBy: { createdAt: 'asc' } } },
  });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order);

  const [hub, drop] = await Promise.all([pointLatLng('hubs', order.hubId), pointLatLng('drop_points', order.dropPointId)]);
  const flight = await flightBlock(order.id);
  const ground = order.mode === 'bike' || order.mode === 'walk';
  let roadRoute = null;
  let riderName: string | null = null;
  if (ground) {
    const assignment = await prisma.riderAssignment.findFirst({ where: { orderId }, orderBy: { planVersion: 'desc' } });
    if (assignment) riderName = (await prisma.rider.findUnique({ where: { id: assignment.riderId } }))?.name ?? null;
    if (hub && drop && process.env.OSRM_URL) {
      try {
        const url = process.env.OSRM_URL + '/route/v1/driving/' + hub.lng + ',' + hub.lat + ';' + drop.lng + ',' + drop.lat;
        const response = await fetch(url + '?overview=simplified&geometries=geojson',{ signal: AbortSignal.timeout(1200) });
        if (response.ok) roadRoute = (await response.json() as { routes?: { geometry: unknown }[] }).routes?.[0]?.geometry ?? null;
      } catch { /* Road geometry is optional when OSRM is offline. */ }
    }
  }

  const waiting = order.status === 'ready' && (order.mode ?? 'drone') === 'drone' ? await batteryWait(order) : null;

  return {
    battery_wait: waiting,
    id: order.id,
    status: order.status,
    road_route: roadRoute, rider_name: riderName,
    mode: order.mode ?? 'drone', mode_reason: order.modeReason,
    estimate: order.promiseP90Min == null ? null : { source: order.etaSource, eta_range_min: [order.promiseP10Min, order.promiseP90Min],
      eta_p50_min: order.promiseP50Min, promise_by: order.promiseBy },
    status_label: STATUS_LABEL[order.status] ?? order.status,
    priority: order.priority,
    hub: { id: order.hubId, name: hub?.name, location: { lat: hub?.lat, lng: hub?.lng } },
    drop_point: { id: order.dropPointId, name: drop?.name, location: { lat: drop?.lat, lng: drop?.lng } },
    items: order.items.map((it) => ({
      product_id: it.productId,
      name: (it.product[nameCol[lang]] as string) || it.product.nameEn,
      qty: it.qty,
      unit_price_paise: it.unitPricePaise,
    })),
    totals: {
      subtotal_paise: order.subtotalPaise,
      gst_paise: gstPaise(order.subtotalPaise),
      delivery_fee_paise: order.deliveryFeePaise,
      priority_fee_paise: order.priorityFeePaise,
      total_paise: order.totalPaise,
    },
    payment: { status: order.paymentStatus, method: order.paymentMethod },
    flight,
    handoff: HANDOFF_STATES.has(order.status) ? { available: true } : null,
    timeline: order.events.map((e) => ({ status: e.status, at: e.createdAt.toISOString() })),
    created_at: order.createdAt.toISOString(),
    delivered_at: order.deliveredAt ? order.deliveredAt.toISOString() : null,
  };
}

export async function myOrders(userId: string, limit: number, cursor?: string) {
  const rows = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: { _count: { select: { items: true } }, dropPoint: { select: { name: true } } },
  });
  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);
  return {
    items: page.map((o) => ({
      id: o.id,
      created_at: o.createdAt.toISOString(),
      status: o.status,
      items_count: o._count.items,
      total_paise: o.totalPaise,
      delivery_minutes: o.deliveredAt ? Math.round((o.deliveredAt.getTime() - o.createdAt.getTime()) / 60000) : null,
      drop_point_name: o.dropPoint?.name ?? null,
    })),
    next_cursor: hasMore ? page[page.length - 1].id : null,
  };
}

export async function orderTimeline(user: AuthUser, orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { userId: true, hubId: true } });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order);
  const events = await prisma.orderEvent.findMany({ where: { orderId }, orderBy: { createdAt: 'asc' } });
  return {
    items: events.map((e) => ({ status: e.status, at: e.createdAt.toISOString(), actor: e.actorType, note: e.note })),
  };
}

export async function cancelOrder(user: AuthUser, orderId: string, reason: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order);
  if (!CANCELLABLE.has(order.status)) {
    throw new AppError(409, 'CANNOT_CANCEL_AFTER_LOADING', 'Order can no longer be cancelled');
  }

  const wasPaid = order.paymentStatus === 'paid';
  await prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ status: string; paymentStatus: string }[]>`SELECT status,"paymentStatus" FROM orders WHERE id=${orderId} FOR UPDATE`;
    if (locked[0]?.status !== order.status || locked[0]?.paymentStatus !== order.paymentStatus)
      throw new AppError(409,'ORDER_CHANGED','Refresh the order before cancelling');
    // Release reserved stock.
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
        hubId: order.hubId, productId, delta: -qty, reason: 'order_release' as const, refOrderId: order.id, actorUserId: user.id,
      })),
    });
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: 'cancelled',
        cancelReason: reason,
        cancelledAt: new Date(),
        ...(wasPaid && order.paymentMethod === 'demo' ? { paymentStatus: 'refunded' as const } : {}),
      },
    });
    await tx.orderEvent.create({
      data: { orderId: order.id, status: 'cancelled', actorType: user.role === 'customer' ? 'customer' : 'dispatcher', actorUserId: user.id, note: reason },
    });
  });

  if (wasPaid) await refundOrder(order.id).catch(() => undefined); // S5-BE-02: test-mode refund
  await publishHubOrder('cancelled', order.id);
  return { id: order.id, status: 'cancelled', refund: { status: wasPaid ? 'initiated' : 'not_needed' } };
}
