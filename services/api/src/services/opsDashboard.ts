import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

const key = 'delivery_modes';
export const modeInput = z.object({
  drones_enabled: z.boolean(),
  bike_batch_max: z.number().int().min(1).max(10),
  walk_max_km: z.number().min(0).max(10),
  replan_interval_s: z.number().int().min(1).max(3600),
});
const stored = modeInput.extend({ affected_orders: z.number().default(0) });
export async function modes(db: Prisma.TransactionClient = prisma) {
  const row = await db.setting.findUnique({ where: { key } });
  return stored.parse(
    row?.value ?? {
      drones_enabled: true,
      bike_batch_max: 3,
      walk_max_km: 1,
      replan_interval_s: 60,
    },
  );
}

// Serialize cutover against reservations and launches, including the first settings write.
export async function canFly(tx: Prisma.TransactionClient) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(704182)`;
  return (await modes(tx)).drones_enabled;
}

export function changeModes(input: z.infer<typeof modeInput>, updatedBy: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(704182)`;
    let affected_orders = 0;
    if (!input.drones_enabled) {
      const moved = await tx.$queryRaw<{ id: string }[]>`
        UPDATE orders SET mode='bike', "updatedAt"=now()
        WHERE (mode='drone' OR mode IS NULL)
          AND status IN ('placed','paid','accepted','packing','ready','on_hold')
          AND NOT EXISTS (SELECT 1 FROM flights WHERE "orderId"=orders.id AND status='in_progress')
        RETURNING id`;
      affected_orders = moved.length;
      const where = { orderId: { in: moved.map((o) => o.id) }, status: 'planned' as const };
      const plans = await tx.flight.findMany({ where });
      await tx.flight.updateMany({
        where,
        data: { status: 'aborted', endedAt: new Date(), abortReason: 'Drones disabled' },
      });
      await tx.drone.updateMany({
        where: { id: { in: plans.map((p) => p.droneId) }, status: 'assigned' },
        data: { status: 'idle' },
      });
    }
    const value = { ...input, affected_orders };
    await tx.setting.upsert({
      where: { key },
      create: { key, value, updatedBy },
      update: { value, updatedBy, version: { increment: 1 } },
    });
    await tx.auditLog.create({
      data: {
        actorUserId: updatedBy,
        action: 'delivery_modes_updated',
        entity: 'setting',
        entityId: key,
        payload: value,
      },
    });
    return value;
  });
}

export async function riders(hubId?: string) {
  const fleet = await prisma.rider.findMany({ where: { hubId }, orderBy: { name: 'asc' } });
  const tasks = await prisma.riderAssignment.findMany({
    where: { riderId: { in: fleet.map((r) => r.id) }, actualDropAt: null },
    orderBy: { sequence: 'asc' },
  });
  return {
    items: fleet.map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      deliveries_today: r.deliveriesToday,
      current_orders: tasks.filter((t) => t.riderId === r.id).map((t) => t.orderId),
    })),
  };
}

export async function summary(hubId?: string) {
  const day = 86400000,
    offset = 19800000;
  const start = Math.floor((Date.now() + offset) / day) * day - offset;
  const orders = await prisma.order.findMany({
    where: { hubId, createdAt: { gte: new Date(start), lt: new Date(start + day) } },
    select: { id: true, mode: true, status: true, deliveredAt: true, createdAt: true },
  });
  const tasks = await prisma.riderAssignment.findMany({
    where: { orderId: { in: orders.map((o) => o.id) }, sequence: { gt: 1 } },
  });
  const by_mode: Record<string, number> = { bike: 0, walk: 0, drone: 0 };
  for (const o of orders) {
    const m = o.mode ?? 'unassigned';
    by_mode[m] = (by_mode[m] ?? 0) + 1;
  }
  const delivered = orders.filter((o) => o.status === 'delivered' && o.deliveredAt);
  const rate = (rows: typeof orders) =>
    rows.length
      ? Math.round(
          (100 * rows.filter((o) => Number(o.deliveredAt) - Number(o.createdAt) <= 900000).length) /
            rows.length,
        )
      : null;
  const { bike, walk, drone } = by_mode;
  const n = bike + walk + drone;
  return {
    by_mode,
    on_time_pct: rate(delivered),
    batched_pct: orders.length
      ? Math.round((100 * new Set(tasks.map((t) => t.orderId)).size) / orders.length)
      : 0,
    avg_cost_inr: n ? Math.round((bike * 52 + walk * 25 + drone * 38) / n) : null,
    avg_co2_g: n ? Math.round((bike * 88 + drone * 30) / n) : null,
    baseline: {
      on_time_pct: rate(delivered.filter((o) => o.mode === 'bike')),
      avg_cost_inr: 52,
      avg_co2_g: 88,
    },
  };
}

export async function stock(hubId?: string) {
  const [forecasts, inventory, run] = await Promise.all([
    prisma.stockForecast.findMany({
      where: { hubId, forecastDate: { lte: new Date(Date.now() + 19800000) } },
      orderBy: [{ forecastDate: 'desc' }, { generatedAt: 'desc' }],
      distinct: ['hubId', 'productId'],
    }),
    prisma.inventory.findMany({ where: { hubId }, include: { product: true } }),
    prisma.mlRun.findFirst({ where: { job: 'stock', status: 'done' }, orderBy: { id: 'desc' } }),
  ]);
  const products = new Map(inventory.map((i) => [i.hubId + '|' + i.productId, i]));
  return {
    items: forecasts.flatMap((f) => {
      const i = products.get(f.hubId + '|' + f.productId);
      if (!i) return [];
      return [
        {
          hub_id: f.hubId,
          product_id: f.productId,
          name: i.product.nameEn,
          on_hand: Math.max(0, i.quantity - i.reserved),
          forecast_7d: Math.round(f.forecast7d ?? 0),
          days_of_cover: Math.round((f.daysOfCover ?? 0) * 10) / 10,
          suggested_restock: f.suggestedRestock ?? 0,
          risk: f.risk,
        },
      ];
    }),
    metrics: run?.metrics ?? null,
  };
}
