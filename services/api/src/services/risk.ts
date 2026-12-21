// S7-ML-05 / S7-FE-07: score a new order and keep the result on it. Advice for a person, never a block.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { mlFetch } from '../lib/mlClient.js';
import { logger } from '../lib/logger.js';

type Scored = {
  score: number; level: 'low' | 'medium' | 'high'; reasons: { code: string; points: number }[];
  suggested_action: string; model_version: string; auc: number; rules_auc: number;
};

async function features(orderId: string) {
  const o = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  const since = new Date(o.createdAt.getTime() - 86400000);
  const [earlier, cancellations, today, address] = await Promise.all([
    prisma.order.count({ where: { userId: o.userId, createdAt: { lt: o.createdAt } } }),
    prisma.order.count({ where: { userId: o.userId, status: 'cancelled', createdAt: { lt: o.createdAt } } }),
    prisma.order.count({ where: { userId: o.userId, createdAt: { gte: since, lte: o.createdAt } } }),
    o.addressId ? prisma.address.findUnique({ where: { id: o.addressId }, select: { mismatchFlag: true, mismatchDistanceM: true } }) : null,
  ]);
  const istHour = new Date(o.createdAt.getTime() + 330 * 60000).getUTCHours();
  return {
    new_user: earlier === 0 ? 1 : 0,
    demo_payment: o.paymentMethod === 'demo' ? 1 : 0,
    pin_mismatch_m: address?.mismatchFlag ? address.mismatchDistanceM ?? 400 : 0,
    late_night: istHour >= 23 || istHour < 5 ? 1 : 0,
    prior_cancellations: cancellations,
    order_value: Math.round(o.totalPaise / 100),
    orders_24h: today,
  };
}

const callModel = async (orderId: string) =>
  mlFetch<Scored>('/ml/v1/risk/score', { method: 'POST', body: JSON.stringify(await features(orderId)) }, 5000);

export async function scoreOrder(orderId: string) {
  try {
    const out = await callModel(orderId);
    await prisma.order.update({
      where: { id: orderId },
      data: { riskScore: out.score, riskLevel: out.level, riskReasons: out.reasons.map((r) => `${r.code}:${r.points}`) },
    });
  } catch (err) {
    logger.warn({ orderId, err: (err as Error).message }, 'Risk score unavailable');
  }
}

export const suggestedAction = (level: string | null, reasons: string[]) => {
  if (reasons.includes('CONFIRMED') || level !== 'high') return 'NONE';
  const has = (code: string) => reasons.some((r) => r.startsWith(code));
  return has('CASH_ON_DELIVERY') && has('REPEAT_CANCELLATIONS') ? 'ASK_PREPAY' : 'CALL_TO_CONFIRM';
};

export async function opsOrder(id: string) {
  const o = await prisma.order.findUnique({
    where: { id },
    include: { items: true, hub: { select: { name: true } }, user: { select: { phone: true } } },
  });
  if (!o) throw new AppError(404, 'ORDER_NOT_FOUND', 'No such order');
  return {
    id: o.id,
    created_at: o.createdAt.toISOString(),
    items_count: o.items.reduce((n, i) => n + i.qty, 0),
    hub_name: o.hub.name,
    phone_last4: o.user.phone.slice(-4),
    risk: o.riskLevel && {
      score: o.riskScore,
      level: o.riskLevel,
      reasons: o.riskReasons.filter((r) => r !== 'CONFIRMED').map((r) => r.split(':')[0]),
      details: o.riskReasons.filter((r) => r !== 'CONFIRMED').map((r) => {
        const [code, points] = r.split(':');
        return { code, points: Number(points) };
      }),
      suggested_action: suggestedAction(o.riskLevel, o.riskReasons),
      confirmed: o.riskReasons.includes('CONFIRMED'),
      model_version: 'risk_v1',
    },
  };
}

export async function confirmRisk(id: string, actorId: string) {
  const done = await prisma.order.updateMany({
    where: { id, riskLevel: { not: null }, NOT: { riskReasons: { has: 'CONFIRMED' } } },
    data: { riskReasons: { push: 'CONFIRMED' } },
  });
  if (done.count) logger.info({ orderId: id, actorId }, 'Order risk marked confirmed');
  return opsOrder(id);
}
