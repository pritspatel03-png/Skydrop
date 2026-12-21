// S8-BE-02: opt-in refill reminders. Only the customer's own orders; no row = off.
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { mlFetch } from '../lib/mlClient.js';
import { logger } from '../lib/logger.js';
import { AppError } from '../lib/errors.js';

const DAY = 86400000;
const IST = 330 * 60000;

export const refillInput = z.object({
  product_id: z.string().min(1).optional(),
  enabled: z.boolean().optional(),
  days_before: z.union([z.literal(3), z.literal(5)]).optional(),
  snooze: z.boolean().optional(),
});

/** 21:00-08:00 IST. */
export function quietHours(now: Date): boolean {
  const hour = new Date(now.getTime() + IST).getUTCHours();
  return hour >= 21 || hour < 8;
}

/** 10:00 IST, N days before the earliest run-out; never in the past. */
export function sendTime(runoutFrom: string, daysBefore: number, now: Date): Date {
  const planned = new Date(new Date(`${runoutFrom}T10:00:00+05:30`).getTime() - daysBefore * DAY);
  return planned > now ? planned : now;
}

interface Bought { productId: string; name: string; orders: { date: string; qty: number }[]; last: Date }

async function history(userId: string): Promise<Bought[]> {
  const items = await prisma.orderItem.findMany({
    where: {
      order: { userId, status: { notIn: ['cancelled', 'failed'] }, paymentStatus: 'paid' },
      product: { isActive: true, categoryId: 'cat_medicines' },
    },
    select: { productId: true, qty: true, product: { select: { nameEn: true } }, order: { select: { createdAt: true } } },
    orderBy: { order: { createdAt: 'asc' } },
  });
  const byProduct = new Map<string, Bought>();
  for (const i of items) {
    const b = byProduct.get(i.productId) ?? { productId: i.productId, name: i.product.nameEn, orders: [], last: i.order.createdAt };
    b.orders.push({ date: i.order.createdAt.toISOString().slice(0, 10), qty: i.qty });
    b.last = i.order.createdAt;
    byProduct.set(i.productId, b);
  }
  return [...byProduct.values()].filter((b) => b.orders.length >= 2);
}

interface Prediction { key: string; status: 'OK' | 'NOT_REGULAR'; regular?: boolean; interval_days?: number; runout_from?: string; runout_to?: string }

async function predict(bought: Bought[]) {
  if (!bought.length) return new Map<string, Prediction>();
  const out = await mlFetch<{ items: Prediction[] }>('/ml/v1/refill/predict', {
    method: 'POST',
    body: JSON.stringify({ items: bought.map((b) => ({ key: b.productId, orders: b.orders })) }),
  });
  return new Map(out.items.map((i) => [i.key, i]));
}

export async function refillSettings(userId: string) {
  const [bought, saved] = await Promise.all([history(userId), prisma.refillSetting.findMany({ where: { userId } })]);
  const predictions = await predict(bought);
  return {
    days_before: saved[0]?.daysBefore ?? 3,
    items: bought.map((b) => {
      const p = predictions.get(b.productId);
      return {
        product_id: b.productId,
        name: b.name,
        enabled: saved.some((s) => s.productId === b.productId && s.enabled),
        regular: Boolean(p?.regular),
        cadence_days: p?.regular ? p.interval_days! : null,
        next_date: p?.regular ? p.runout_from ?? null : null,
        orders: b.orders.length,
      };
    }),
  };
}

export async function saveRefillSettings(userId: string, input: z.infer<typeof refillInput>, now = new Date()) {
  const { product_id: productId, enabled, days_before: daysBefore, snooze } = input;
  if (!productId) {
    if (daysBefore) await prisma.refillSetting.updateMany({ where: { userId }, data: { daysBefore } });
    return refillSettings(userId);
  }
  if (!(await history(userId)).some((b) => b.productId === productId)) {
    throw new AppError(404, 'PRODUCT_NOT_REGULAR', 'You have not ordered this regularly');
  }
  const data = {
    ...(enabled === undefined ? {} : { enabled, disabledAt: enabled ? null : now }),
    ...(daysBefore ? { daysBefore } : {}),
    ...(snooze ? { snoozedTo: new Date(now.getTime() + 3 * DAY) } : {}),
  };
  await prisma.refillSetting.upsert({
    where: { userId_productId: { userId, productId } },
    create: { userId, productId, ...data },
    update: data,
  });
  if (enabled === false) await prisma.refillReminder.deleteMany({ where: { userId, productId, sentAt: null } });
  return refillSettings(userId);
}

async function validRxUntil(userId: string, productId: string): Promise<string | null> {
  const rx = await prisma.prescription.findFirst({
    where: { userId, status: 'approved', reviewedAt: { gte: new Date(Date.now() - 180 * DAY) }, items: { some: { productId } } },
    orderBy: { reviewedAt: 'desc' },
  });
  // TEAM ASSUMPTION: a prescription is shown as valid for 180 days after approval.
  return rx?.reviewedAt ? new Date(rx.reviewedAt.getTime() + 180 * DAY).toISOString().slice(0, 10) : null;
}

export async function refillSuggestions(userId: string, now = new Date()) {
  const on = await prisma.refillSetting.findMany({ where: { userId, enabled: true } });
  if (!on.length) return { items: [] };
  const bought = (await history(userId)).filter((b) => on.some((s) => s.productId === b.productId));
  const predictions = await predict(bought);
  const items = [];
  for (const b of bought) {
    const p = predictions.get(b.productId);
    const setting = on.find((s) => s.productId === b.productId)!;
    if (!p?.regular || !p.runout_from) continue;
    const opens = new Date(`${p.runout_from}T00:00:00+05:30`).getTime() - setting.daysBefore * DAY;
    if (now.getTime() < opens || (setting.snoozedTo && setting.snoozedTo > now)) continue;
    const product = await prisma.product.findUniqueOrThrow({ where: { id: b.productId } });
    items.push({
      product_id: b.productId,
      name: b.name,
      price_paise: product.pricePaise,
      runout_from: p.runout_from,
      runout_to: p.runout_to!,
      basis: `${b.orders.length} past orders, every ~${p.interval_days} days`,
      needs_prescription: product.needsPrescription,
      prescription_valid_until: product.needsPrescription ? await validRxUntil(userId, b.productId) : null,
    });
  }
  return { items };
}

/** Schedule one reminder per product per cycle, then release the ones that are due. */
export async function runRefillJob(now = new Date()) {
  // History goes 30 days after opting out.
  const old = await prisma.refillSetting.findMany({ where: { enabled: false, disabledAt: { lt: new Date(now.getTime() - 30 * DAY) } } });
  for (const s of old) {
    await prisma.refillReminder.deleteMany({ where: { userId: s.userId, productId: s.productId } });
    await prisma.refillSetting.delete({ where: { userId_productId: { userId: s.userId, productId: s.productId } } });
  }
  const on = await prisma.refillSetting.findMany({ where: { enabled: true } });
  for (const userId of new Set(on.map((s) => s.userId))) {
    const mine = on.filter((s) => s.userId === userId);
    const bought = (await history(userId)).filter((b) => mine.some((s) => s.productId === b.productId));
    const predictions = await predict(bought);
    for (const b of bought) {
      const p = predictions.get(b.productId);
      if (!p?.regular || !p.runout_from) continue;
      const setting = mine.find((s) => s.productId === b.productId)!;
      await prisma.refillReminder.upsert({
        where: { userId_productId_lastOrderAt: { userId, productId: b.productId, lastOrderAt: b.last } },
        create: { userId, productId: b.productId, lastOrderAt: b.last, runoutFrom: new Date(p.runout_from),
          runoutTo: new Date(p.runout_to!), sendAt: sendTime(p.runout_from, setting.daysBefore, now) },
        update: {},
      });
    }
  }
  if (quietHours(now)) return { released: 0 };
  // shortcut: there is no push channel yet; a released reminder is only seen on the home card.
  const due = await prisma.refillReminder.updateMany({ where: { sentAt: null, sendAt: { lte: now } }, data: { sentAt: now } });
  return { released: due.count };
}

export function startRefillJob() {
  const run = () => runRefillJob().catch((err) => logger.warn({ err: String(err) }, 'Refill job failed'));
  void run();
  setInterval(run, 3600000).unref();
}
