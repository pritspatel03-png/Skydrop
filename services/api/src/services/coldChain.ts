// S8-ML-04 / S8-FE-05: which box a 2-8 C order goes in. Staff confirm before it can leave.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { mlFetch } from '../lib/mlClient.js';
import { assertOrderAccess } from '../middleware/rbac.js';
import type { AuthUser } from '../middleware/auth.js';

export const BOXES = ['normal', 'insulated', 'insulated_2_packs'] as const;
export type Box = (typeof BOXES)[number];

interface Risk { options: { box: Box; p_excursion: number; p_low: number; p_high: number }[]; recommended: Box; drone_paused: boolean }

export async function coldItems(orderId: string): Promise<string[]> {
  const items = await prisma.orderItem.findMany({
    where: { orderId, product: { coldChain: true } }, select: { product: { select: { nameEn: true } } },
  });
  return items.map((i) => i.product.nameEn);
}

/** True while a cold order has no confirmed box, so it must not be handed over. */
export async function coldBoxMissing(orderId: string): Promise<boolean> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { coldBox: true } });
  return !order?.coldBox && (await coldItems(orderId)).length > 0;
}

async function load(user: AuthUser, orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order);
  return order;
}

async function assess(order: { promiseP50Min: number | null; mode: string | null }) {
  const [weather, setting] = await Promise.all([
    prisma.weatherObservation.findFirst({ where: { tempC: { not: null } }, orderBy: { observedAt: 'desc' } }),
    prisma.setting.findUnique({ where: { key: 'coldchain' } }),
  ]);
  // TEAM ASSUMPTIONS: 38 C drone limit, 34 C when there is no weather reading, 30 min trip.
  const limit = Number((setting?.value as { drone_limit_c?: number } | null)?.drone_limit_c ?? 38);
  const outside = weather?.tempC ?? 34;
  const route = order.promiseP50Min ?? 30;
  const mode = order.mode ?? 'drone';
  let risk: Risk | null = null;
  try {
    risk = await mlFetch<Risk>('/ml/v1/coldchain/risk', {
      method: 'POST', body: JSON.stringify({ route_min: route, outside_c: outside, mode, drone_limit_c: limit }),
    });
  } catch (err) {
    if (!(err instanceof AppError)) throw err;
  }
  return {
    route_min: route,
    outside_c: outside,
    weather_assumed: !weather,
    mode,
    options: risk?.options ?? [],
    // Without the model, pack for the worst case.
    recommended: risk?.recommended ?? ('insulated_2_packs' as Box),
    drone_paused: risk?.drone_paused ?? outside > limit,
    model_available: Boolean(risk),
    research_only: true,
  };
}

export async function coldBox(user: AuthUser, orderId: string) {
  const order = await load(user, orderId);
  const items = await coldItems(orderId);
  if (!items.length) return { required: false as const };
  return { required: true as const, items, confirmed: order.coldBox, ...(await assess(order)) };
}

export async function confirmColdBox(user: AuthUser, orderId: string, box: Box, icePacks: number) {
  const order = await load(user, orderId);
  if (!(await coldItems(orderId)).length) throw new AppError(409, 'NOT_A_COLD_ORDER', 'This order has no cold item');
  if (!['accepted', 'packing'].includes(order.status)) throw new AppError(409, 'INVALID_STATUS', 'Order is not being packed');
  const risk = await assess(order);
  const toBike = risk.drone_paused && risk.mode === 'drone';
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: orderId }, data: {
      coldBox: { box, ice_packs: icePacks, recommended: risk.recommended, confirmed_by: user.id, at: new Date().toISOString() },
      ...(toBike ? { mode: 'bike' as const } : {}),
    } });
    await tx.orderEvent.create({ data: { orderId, status: order.status, actorType: 'hub_staff', actorUserId: user.id,
      note: `cold box: ${box}, ${icePacks} ice packs${toBike ? '; too hot for a drone, sent by bike' : ''}` } });
  });
  return coldBox(user, orderId);
}
