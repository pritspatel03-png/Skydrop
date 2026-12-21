// S7-BE-04: batches, First-Expiry-First-Out picking and expiry alerts.
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';

export type Batch = { id: string; batchNo: string; expiryDate: Date | null; qty: number };
export type Suggestion = 'MOVE_TO_HUB' | 'DISCOUNT' | 'RETURN_TO_DISTRIBUTOR';

/** Today in IST, as the UTC midnight that a @db.Date column uses. */
export const today = (now = new Date()) => new Date(new Date(now.getTime() + 19800000).toISOString().slice(0, 10));
export const daysLeft = (expiry: Date, on = today()) => Math.round((expiry.getTime() - on.getTime()) / 86400000);

/** Earliest valid batch first; expired stock is never offered. A batch is good through its expiry date. */
export function fefo<T extends Batch>(batches: T[], qty: number, on = today()) {
  const valid = batches
    .filter((b) => b.qty > 0 && (!b.expiryDate || b.expiryDate >= on))
    .sort((a, b) => (a.expiryDate?.getTime() ?? Infinity) - (b.expiryDate?.getTime() ?? Infinity));
  const picks: { batch: T; qty: number }[] = [];
  let left = qty;
  for (const batch of valid) {
    if (!left) break;
    const take = Math.min(left, batch.qty);
    picks.push({ batch, qty: take });
    left -= take;
  }
  return { picks, short: left };
}

export const suggestionFor = (days: number, sellsMoreElsewhere: boolean): Suggestion | null =>
  days < 15 ? 'RETURN_TO_DISTRIBUTOR' : days < 30 ? 'DISCOUNT' : days < 60 && sellsMoreElsewhere ? 'MOVE_TO_HUB' : null;

/** Throws if the in-date batches cannot cover the order. Products with no batch records are not checked. */
export async function assertInDate(hubId: string, needed: Map<string, number>) {
  const rows = await prisma.inventoryBatch.findMany({ where: { hubId, productId: { in: [...needed.keys()] } } });
  for (const [productId, qty] of needed) {
    const mine = rows.filter((b) => b.productId === productId);
    if (mine.length && fefo(mine, qty).short)
      throw new AppError(409, 'EXPIRED_STOCK', 'Not enough in-date stock for this item', { product_id: productId });
  }
}

/** Take sold units out of batches (inside the delivery transaction) and count near-expiry ones as saved. */
export async function consume(tx: Prisma.TransactionClient, hubId: string, productId: string, qty: number) {
  const rows = await tx.inventoryBatch.findMany({ where: { hubId, productId } });
  const { picks } = fefo(rows, qty);
  if (!picks.length) return;
  const { pricePaise } = await tx.product.findUniqueOrThrow({ where: { id: productId }, select: { pricePaise: true } });
  for (const p of picks) {
    await tx.inventoryBatch.update({ where: { id: p.batch.id }, data: { qty: { decrement: p.qty } } });
    if (p.batch.expiryDate && daysLeft(p.batch.expiryDate) < 60)
      await record(tx, hubId, p.batch.id, productId, 'SOLD', p.qty, p.qty * pricePaise, null);
  }
}

// Raw SQL: see the S7 expiry_actions migration.
const record = (
  tx: Prisma.TransactionClient, hubId: string, batchId: string, productId: string, action: string,
  qty: number, valuePaise: number, actor: string | null,
) => tx.$executeRaw`
  INSERT INTO expiry_actions ("hubId", "batchId", "productId", action, qty, "valuePaise", "actorUserId")
  VALUES (${hubId}, ${batchId}, ${productId}, ${action}, ${qty}, ${valuePaise}, ${actor})`;

export async function expiryAlerts(hubId: string) {
  const on = today();
  const rows = await prisma.inventoryBatch.findMany({
    where: { hubId, qty: { gt: 0 }, expiryDate: { lt: new Date(on.getTime() + 60 * 86400000) } },
    orderBy: { expiryDate: 'asc' },
  });
  const ids = [...new Set(rows.map((r) => r.productId))];
  const [products, forecasts, hubs, handled, saved] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, nameEn: true, pricePaise: true } }),
    prisma.stockForecast.findMany({
      where: { productId: { in: ids } }, orderBy: { forecastDate: 'desc' }, distinct: ['hubId', 'productId'],
    }),
    prisma.hub.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
    prisma.$queryRaw<{ batchId: string }[]>`
      SELECT "batchId" FROM expiry_actions WHERE "hubId" = ${hubId} AND action = 'DISCOUNT'`,
    prisma.$queryRaw<{ value: bigint | null }[]>`
      SELECT sum("valuePaise") AS value FROM expiry_actions
      WHERE "hubId" = ${hubId} AND action IN ('MOVE', 'SOLD')
        AND "createdAt" >= ${new Date(`${on.toISOString().slice(0, 7)}-01T00:00:00+05:30`)}`,
  ]);
  const items = rows.flatMap((b) => {
    const product = products.find((p) => p.id === b.productId);
    if (!product || !b.expiryDate) return [];
    const days = daysLeft(b.expiryDate, on);
    const sells = (hub: string) => forecasts.find((f) => f.hubId === hub && f.productId === b.productId)?.forecast7d ?? 0;
    const target = hubs.filter((h) => h.id !== hubId && sells(h.id) > sells(hubId)).sort((a, c) => sells(c.id) - sells(a.id))[0];
    const suggestion = suggestionFor(days, !!target);
    if (!suggestion) return [];
    return [{
      batch_id: b.id, product_id: b.productId, name: product.nameEn, batch_no: b.batchNo, qty: b.qty,
      expiry_date: b.expiryDate.toISOString().slice(0, 10), days_left: days, suggestion,
      target_hub_id: suggestion === 'MOVE_TO_HUB' ? target.id : null,
      target_hub_name: suggestion === 'MOVE_TO_HUB' ? target.name : null,
      discount_pct: suggestion === 'DISCOUNT' ? (days < 18 ? 30 : 20) : null,
      discounted: handled.some((h) => h.batchId === b.id),
      value_paise: b.qty * product.pricePaise,
    }];
  });
  return { items, waste_avoided_paise_month: Number(saved[0]?.value ?? 0) };
}

/** Do what the alert suggests. Reserved units stay where they are. */
export async function actOnAlert(hubId: string, batchId: string, actorUserId: string) {
  const alert = (await expiryAlerts(hubId)).items.find((i) => i.batch_id === batchId);
  if (!alert) throw new AppError(404, 'ALERT_NOT_FOUND', 'That alert is no longer open');
  const action = alert.suggestion === 'MOVE_TO_HUB' ? 'MOVE' : alert.suggestion === 'DISCOUNT' ? 'DISCOUNT' : 'RETURN';
  if (action === 'DISCOUNT' && alert.discounted) return expiryAlerts(hubId);
  await prisma.$transaction(async (tx) => {
    let qty = alert.qty;
    if (action !== 'DISCOUNT') {
      const [stock] = await tx.$queryRaw<{ free: number }[]>`
        SELECT quantity - reserved AS free FROM inventory
        WHERE "hubId" = ${hubId} AND "productId" = ${alert.product_id} FOR UPDATE`;
      qty = Math.min(qty, stock?.free ?? 0);
      if (qty <= 0) throw new AppError(409, 'STOCK_RESERVED', 'These units are reserved for orders');
      const taken = await tx.inventoryBatch.updateMany({ where: { id: batchId, qty: { gte: qty } }, data: { qty: { decrement: qty } } });
      if (!taken.count) throw new AppError(409, 'STOCK_CHANGED', 'Stock changed. Refresh and try again');
      await tx.inventory.update({ where: { hubId_productId: { hubId, productId: alert.product_id } }, data: { quantity: { decrement: qty } } });
      await tx.inventoryMovement.create({ data: { hubId, productId: alert.product_id, delta: -qty, reason: 'stock_count', actorUserId } });
      if (action === 'MOVE') await addStock(tx, alert.target_hub_id!, alert.product_id, alert.batch_no, new Date(alert.expiry_date), qty, actorUserId);
    }
    await record(tx, hubId, batchId, alert.product_id, action, qty, Math.round((alert.value_paise / alert.qty) * qty), actorUserId);
  });
  return expiryAlerts(hubId);
}

async function addStock(
  tx: Prisma.TransactionClient, hubId: string, productId: string, batchNo: string, expiryDate: Date, qty: number, actorUserId: string,
) {
  await tx.inventory.upsert({
    where: { hubId_productId: { hubId, productId } },
    create: { hubId, productId, quantity: qty },
    update: { quantity: { increment: qty } },
  });
  const batch = await tx.inventoryBatch.create({ data: { hubId, productId, batchNo, expiryDate, qty } });
  await tx.inventoryMovement.create({ data: { hubId, productId, delta: qty, reason: 'received', actorUserId } });
  return batch;
}

export async function listBatches(hubId: string) {
  const [batches, stock] = await Promise.all([
    prisma.inventoryBatch.findMany({ where: { hubId, qty: { gt: 0 } }, orderBy: { expiryDate: 'asc' }, take: 500 }),
    prisma.inventory.findMany({ where: { hubId }, include: { product: { select: { nameEn: true } } }, orderBy: { product: { nameEn: 'asc' } } }),
  ]);
  return {
    items: batches.map((b) => ({
      batch_id: b.id, product_id: b.productId, batch_no: b.batchNo, qty: b.qty,
      expiry_date: b.expiryDate?.toISOString().slice(0, 10) ?? null,
    })),
    products: stock.map((s) => ({ product_id: s.productId, name: s.product.nameEn })),
  };
}

export async function receiveBatch(
  hubId: string, input: { product_id: string; batch_no: string; expiry_date: string; qty: number }, actorUserId: string,
) {
  if (!Number.isInteger(input.qty) || input.qty < 1 || input.qty > 10000)
    throw new AppError(422, 'QTY_INVALID', 'Quantity must be a whole number from 1 to 10000');
  const expiry = new Date(input.expiry_date);
  if (Number.isNaN(expiry.getTime()) || expiry < today())
    throw new AppError(422, 'EXPIRY_IN_PAST', 'This date is in the past. Check the strip.');
  if (!(await prisma.product.findUnique({ where: { id: input.product_id }, select: { id: true } })))
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'No such product');
  const batch = await prisma.$transaction((tx) =>
    addStock(tx, hubId, input.product_id, input.batch_no, expiry, input.qty, actorUserId));
  return { batch_id: batch.id };
}
