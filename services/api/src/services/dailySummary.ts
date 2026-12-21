// S7-ML-04: yesterday in numbers, written up once each night.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { mlFetch } from '../lib/mlClient.js';
import { logger } from '../lib/logger.js';

const IST_MS = 330 * 60000;
export const istDate = (now = new Date(), daysAgo = 0) =>
  new Date(now.getTime() + IST_MS - daysAgo * 86400000).toISOString().slice(0, 10);

export async function dailyNumbers(date: string) {
  const from = new Date(`${date}T00:00:00+05:30`);
  const to = new Date(from.getTime() + 86400000);
  const [n] = await prisma.$queryRaw<{ orders: bigint; delivered: bigint; late: bigint; cancelled: bigint }[]>`
    SELECT count(*) AS orders, count(*) FILTER (WHERE status = 'delivered') AS delivered,
      count(*) FILTER (WHERE "deliveredAt" > "promiseBy") AS late, count(*) FILTER (WHERE status = 'cancelled') AS cancelled
    FROM orders WHERE "createdAt" >= ${from} AND "createdAt" < ${to}`;
  const [holds, stockouts] = await Promise.all([
    prisma.hold.count({ where: { startsAt: { lt: to }, OR: [{ endsAt: null }, { endsAt: { gte: from } }] } }),
    prisma.inventory.count({ where: { quantity: 0 } }),
  ]);
  return {
    orders: Number(n.orders), delivered: Number(n.delivered), late: Number(n.late),
    cancelled: Number(n.cancelled), holds, stockouts,
  };
}

export async function generateSummary(date: string) {
  const numbers = await dailyNumbers(date);
  const text = await mlFetch<{ headline: string; bullets: string[]; model: string }>(
    '/ml/v1/summary/daily', { method: 'POST', body: JSON.stringify({ date, numbers }) }, 60000);
  const data = { headline: text.headline, bullets: text.bullets, numbers, model: text.model, generatedAt: new Date() };
  await prisma.dailySummary.upsert({ where: { date: new Date(date) }, create: { date: new Date(date), ...data }, update: data });
}

export async function getSummary(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))
    throw new AppError(400, 'INVALID_DATE', 'date is YYYY-MM-DD');
  const row = await prisma.dailySummary.findUnique({ where: { date: new Date(date) } });
  if (!row) throw new AppError(404, 'NOT_GENERATED_YET', 'The summary for that day is not ready yet');
  return {
    date, headline: row.headline, bullets: row.bullets, numbers: row.numbers,
    generated_at: row.generatedAt.toISOString(), model: row.model,
  };
}

/** From 02:30 IST, write yesterday's summary if it is missing (also catches up after a restart). */
export function startDailySummary() {
  const run = async () => {
    if (new Date(Date.now() + IST_MS).toISOString().slice(11, 16) < '02:30') return;
    const date = istDate(new Date(), 1);
    if (!(await prisma.dailySummary.findUnique({ where: { date: new Date(date) } }))) await generateSummary(date);
  };
  const safely = () => run().catch((err) => logger.warn({ err }, 'Daily summary failed; will retry'));
  void safely();
  return setInterval(safely, 600000);
}
