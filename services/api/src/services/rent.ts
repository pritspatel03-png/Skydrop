// S9-BE-05..08: rental items and units, bookings, money, returns.
// One unit can never be booked twice: rental_blocks has an exclusion constraint.
// All amounts are integer paise, computed here and nowhere else.
import { randomInt } from 'node:crypto';
import type { Prisma, RentalBooking, RentalItem } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { config } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { push } from './push.js';
import { serial } from '../lib/serial.js';
import { newId } from '../lib/ids.js';
import { publish } from '../lib/events.js';
import { logger } from '../lib/logger.js';
import { mlFetch } from '../lib/mlClient.js';
import { stripe, requireStripe } from '../lib/stripe.js';
import { signedFile, storeFile, removeFile } from './rxStorage.js';

export const DELIVERY_PAISE = 2900;
export const PICKUP_PAISE = 2900;
const MIN_RENT = 9900;
const MAX_LATE_DAYS = 5;
const MAX_DAYS = 28;
const HOLD_MIN = 15;
const DAY = 86400_000;
const HOUR = 3600_000;

// ---- dates (rental days are calendar days in the hub's time zone) -------------------
export const tzFor = (lng: number) => (lng < 0 ? 'America/Halifax' : 'Asia/Kolkata');
const toDate = (s: string) => new Date(`${s}T00:00:00Z`);
export const ymd = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (s: string, n: number) => ymd(new Date(toDate(s).getTime() + n * DAY));
export const dayDiff = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / DAY);
export const localToday = (tz: string, now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: tz });

/** The instant of a local wall-clock time on a date. */
export function zoned(date: string, hour: number, tz: string): Date {
  const guess = new Date(`${date}T${String(hour).padStart(2, '0')}:00:00Z`);
  const seen = new Date(guess.toLocaleString('en-US', { timeZone: tz }) + ' UTC');
  return new Date(guess.getTime() - (seen.getTime() - guess.getTime()));
}
const dueAt = (to: string, tz: string) => zoned(to, 20, tz);
const graceEnd = (b: { toDate: Date; tz: string }) => zoned(addDays(ymd(b.toDate), 1), 12, b.tz);

// ---- price -----------------------------------------------------------------------------
export function rentFor(days: number, item: { dayPaise: number; weekPaise: number }) {
  const rent = Math.floor(days / 7) * item.weekPaise + Math.min((days % 7) * item.dayPaise, item.weekPaise);
  return Math.max(rent, MIN_RENT);
}

export function quoteFor(item: { dayPaise: number; weekPaise: number; depositPaise: number }, from: string, to: string) {
  const days = dayDiff(from, to);
  if (days < 1 || days > MAX_DAYS) throw new AppError(422, 'BAD_DATES', `Choose between 1 and ${MAX_DAYS} days`);
  const rent = rentFor(days, item);
  const cost = rent + DELIVERY_PAISE + PICKUP_PAISE;
  return {
    days, rent, delivery: DELIVERY_PAISE, pickup: PICKUP_PAISE, deposit: item.depositPaise,
    pay_today: cost + item.depositPaise, back_after_return: item.depositPaise, rental_cost: cost,
    late_fee_per_day: item.dayPaise, late_fee_cap: Math.min(MAX_LATE_DAYS * item.dayPaise, item.depositPaise),
    unit: 'paise' as const,
  };
}

export const carrierFor = (i: { weightG: number; maxSideMm: number; lithium: boolean }) =>
  (i.weightG > 2350 || i.maxSideMm > 300 || i.lithium ? 'rider' : 'drone');

function on() {
  if (!config.RENT_ENABLED) throw new AppError(403, 'RENT_OFF', 'Renting is not available');
}

async function itemOr404(id: string) {
  const item = await prisma.rentalItem.findUnique({ where: { id } });
  if (!item) throw new AppError(404, 'ITEM_NOT_FOUND', 'Item not found');
  return item;
}

const publicItem = (i: RentalItem) => ({
  id: i.id, name: i.name, category: i.category, about: i.about, cleaning: i.cleaning, parts: i.parts as string[],
  carrier: carrierFor(i), walking_aid: i.walkingAid,
  prices: { day: i.dayPaise, week: i.weekPaise, deposit: i.depositPaise, currency: 'INR', unit: 'paise' },
});

export async function listItems(category?: string, query?: string) {
  on();
  const items = await prisma.rentalItem.findMany({
    where: { category: category || undefined, name: query ? { contains: query, mode: 'insensitive' } : undefined },
    orderBy: { name: 'asc' },
  });
  return { items: items.map(publicItem), next_cursor: null };
}

export async function getItem(id: string) {
  on();
  return publicItem(await itemOr404(id));
}

export async function quote(itemId: string, from: string, to: string) {
  on();
  return quoteFor(await itemOr404(itemId), from, to);
}

// ---- availability ------------------------------------------------------------------------
type Db = Prisma.TransactionClient;

async function freeMap(itemId: string, from: string, to: string, hubId?: string, db: Db = prisma) {
  const assets = await db.rentalAsset.findMany({
    where: { itemId, hubId, status: { not: 'retired' } }, select: { tag: true }, orderBy: { tag: 'asc' },
  });
  const tags = assets.map((a) => a.tag);
  const blocks = await db.$queryRaw<{ tag: string; a: string; b: string }[]>`
    SELECT asset_tag AS tag, lower(blocked)::text AS a, upper(blocked)::text AS b FROM rental_blocks
    WHERE asset_tag = ANY(${tags}) AND blocked && daterange(${from}::date, ${to}::date, '[]')`;
  return { tags, blocks };
}
const freeTags = (m: Awaited<ReturnType<typeof freeMap>>, from: string, end: string) =>
  m.tags.filter((t) => !m.blocks.some((b) => b.tag === t && b.a < end && b.b > from));

export async function availability(itemId: string, from: string, to: string) {
  on();
  const item = await itemOr404(itemId);
  if (dayDiff(from, to) < 0 || dayDiff(from, to) > 92) throw new AppError(422, 'BAD_DATES', 'Choose up to three months');
  const m = await freeMap(itemId, from, to);
  const taken: { from: string; to: string }[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    if (freeTags(m, d, addDays(d, 1)).length) continue;
    const last = taken.at(-1);
    if (last && addDays(last.to, 1) === d) last.to = d;
    else taken.push({ from: d, to: d });
  }
  return { item_id: itemId, hub_tz: 'Asia/Kolkata', taken, prices: publicItem(item).prices };
}

export async function nearestFree(item: RentalItem, from: string, to: string, today: string) {
  const days = dayDiff(from, to);
  const m = await freeMap(item.id, addDays(from, -30), addDays(from, 30 + days + item.cleaningDays));
  const found: { from: string; to: string }[] = [];
  for (let off = 1; off <= 30 && found.length < 2; off++) {
    for (const start of [addDays(from, -off), addDays(from, off)]) {
      if (start >= today && found.length < 2 && freeTags(m, start, addDays(start, days + item.cleaningDays + 1)).length) {
        found.push({ from: start, to: addDays(start, days) });
      }
    }
  }
  return found;
}

/** Block [from, to + cleaning] on a unit. False when the constraint says it is taken. */
async function block(db: Db, tag: string, bookingId: string | null, from: string, to: string, cleaningDays: number, kind = 'booking') {
  const n = await db.$executeRaw`
    INSERT INTO rental_blocks (asset_tag, kind, booking_id, blocked)
    VALUES (${tag}, ${kind}, ${bookingId}, daterange(${from}::date, ${addDays(to, cleaningDays + 1)}::date, '[)'))
    ON CONFLICT DO NOTHING`;
  return n === 1;
}
const unblock = (db: Db, bookingId: string) => db.$executeRaw`DELETE FROM rental_blocks WHERE booking_id = ${bookingId}`;
const lockItem = (db: Db, itemId: string) => db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${'rent:' + itemId}))`;

// ---- events and states ------------------------------------------------------------------
export const RENT_MOVES: Record<string, string[]> = {
  reserved: ['paid', 'cancelled'],
  paid: ['checked_out', 'cancelled'],
  checked_out: ['delivering', 'cancelled'],
  delivering: ['in_use', 'delivery_failed'],
  delivery_failed: ['delivering', 'inspecting'],
  in_use: ['return_booked', 'late', 'lost_review'],
  return_booked: ['picked_up', 'in_use', 'late'],
  late: ['return_booked', 'picked_up', 'lost_review'],
  picked_up: ['inspecting'],
  inspecting: ['settled', 'damage_review'],
  damage_review: ['settled'],
  lost_review: ['picked_up', 'settled'],
  settled: ['closed'],
  cancelled: [], closed: [],
};

const log = (db: Db, bookingId: string, what: string, actor: string, reason?: string, at = new Date()) =>
  db.rentalEvent.create({ data: { bookingId, what, actor, reason, at } });

async function move(db: Db, b: RentalBooking, to: string, actor: string, reason?: string, data: Prisma.RentalBookingUpdateInput = {}, now = new Date()) {
  if (!RENT_MOVES[b.status]?.includes(to)) {
    throw new AppError(409, 'ILLEGAL_STATE', `Cannot change from ${b.status} to ${to}`, { status: b.status });
  }
  const done = await db.rentalBooking.updateMany({ where: { id: b.id, status: b.status }, data: { status: to, ...data } as never });
  if (!done.count) throw new AppError(409, 'ILLEGAL_STATE', 'The booking changed, try again');
  await log(db, b.id, to, actor, reason, now);
  return db.rentalBooking.findUniqueOrThrow({ where: { id: b.id } });
}

async function find(id: string) {
  const b = await prisma.rentalBooking.findUnique({ where: { id } });
  if (!b) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  return b;
}
async function own(userId: string, id: string) {
  const b = await find(id);
  if (b.userId !== userId) throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  return b;
}
const changed = (b: RentalBooking) => publish(`hub:${b.hubId}`, { type: 'rental', id: b.id, status: b.status });

// ---- booking -------------------------------------------------------------------------------
export interface BookInput { item_id: string; from: string; to: string; address_id?: string }

export async function book(userId: string, input: BookInput, now = new Date()) {
  on();
  const item = await itemOr404(input.item_id);
  const q = quoteFor(item, input.from, input.to);
  // The hub nearest the address first; other hubs only if it has no free unit.
  let hubs: { id: string; lng: number }[];
  if (input.address_id) {
    const address = await prisma.address.findFirst({ where: { id: input.address_id, userId } });
    if (!address) throw new AppError(404, 'ADDRESS_NOT_FOUND', 'Address not found');
    hubs = await prisma.$queryRaw`SELECT h.id, ST_X(h.location::geometry) lng FROM hubs h, addresses a
      WHERE a.id=${input.address_id} AND h."isActive" AND ST_DWithin(h.location, a.pin, 30000) ORDER BY h.location <-> a.pin`;
    if (!hubs.length) throw new AppError(422, 'OUT_OF_AREA', 'We cannot deliver to this address yet');
  } else {
    hubs = await prisma.$queryRaw`SELECT id, ST_X(location::geometry) lng FROM hubs WHERE "isActive" ORDER BY id`;
  }
  const tz = tzFor(hubs[0]?.lng ?? 72);
  const today = localToday(tz, now);
  if (input.from < today) throw new AppError(422, 'BAD_DATES', 'The start date has passed');

  const made = await prisma.$transaction(async (tx) => {
    await lockItem(tx, item.id);
    const [{ n }] = await tx.$queryRaw<{ n: bigint }[]>`SELECT nextval('rental_no') AS n`;
    const id = `RN-${String(n).padStart(4, '0')}`;
    for (const hub of hubs) {
      const units = await tx.rentalAsset.findMany({
        where: { itemId: item.id, hubId: hub.id, status: { notIn: ['retired', 'repair'] } }, orderBy: { tag: 'asc' },
      });
      for (const unit of units) {
        if (!await block(tx, unit.tag, id, input.from, input.to, item.cleaningDays)) continue;
        const booking = await tx.rentalBooking.create({ data: {
          id, userId, itemId: item.id, assetTag: unit.tag, hubId: hub.id, addressId: input.address_id,
          fromDate: toDate(input.from), toDate: toDate(input.to), tz: tzFor(hub.lng),
          rentPaise: q.rent, deliveryPaise: q.delivery, pickupPaise: q.pickup, depositPaise: q.deposit,
          heldUntil: new Date(now.getTime() + HOLD_MIN * 60_000), dueAt: dueAt(input.to, tzFor(hub.lng)),
          pickupCode: String(randomInt(1000, 10000)), createdAt: now,
        } });
        await log(tx, id, 'reserved', userId, undefined, now);
        return booking;
      }
    }
    return null;
  });
  if (made) return made;
  await prisma.rentalMiss.create({ data: { itemId: item.id, from: toDate(input.from), to: toDate(input.to) } });
  throw new AppError(409, 'DATES_TAKEN', 'No unit is free for those dates', { nearest: await nearestFree(item, input.from, input.to, today) });
}

// ---- money ---------------------------------------------------------------------------------
async function intent(amount: number, metadata: Record<string, string>, key: string) {
  if (!config.STRIPE_SECRET_KEY.startsWith('sk_test_') || !config.STRIPE_PUBLISHABLE_KEY.startsWith('pk_test_') || !config.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(503, 'STRIPE_UNAVAILABLE', 'Test payments are not configured');
  }
  const pi = await requireStripe().paymentIntents.create(
    { amount, currency: config.STRIPE_CURRENCY, metadata, automatic_payment_methods: { enabled: true } },
    { idempotencyKey: key },
  ).catch(() => { throw new AppError(503, 'STRIPE_UNAVAILABLE', 'Card payments are not working just now'); });
  return { payment_intent_id: pi.id, client_secret: pi.client_secret, publishable_key: config.STRIPE_PUBLISHABLE_KEY, amount, currency: config.STRIPE_CURRENCY };
}
const total = (b: RentalBooking) => b.rentPaise + b.deliveryPaise + b.pickupPaise + b.depositPaise;

export async function pay(userId: string, id: string, method: 'card' | 'demo') {
  const b = await own(userId, id);
  if (b.status !== 'reserved') throw new AppError(409, 'ALREADY_PAID', 'This booking is not waiting for payment');
  if (method === 'card') {
    await prisma.rentalBooking.update({ where: { id }, data: { payMethod: 'card' } });
    return intent(total(b), { booking_id: id, purpose: 'booking' }, `rent_${id}`);
  }
  await move(prisma, b, 'paid', userId, 'demo payment', { paidPaise: total(b), payMethod: 'demo', heldUntil: null });
  return { paid: true, amount: total(b) };
}

/** Money back, once per booking and reason. "Sent" means the provider accepted it. */
export async function refund(id: string, reason: string, amount: number) {
  if (amount <= 0) return false;
  const b = await find(id);
  const rowId = `rfd_${id}_${reason}`;
  if (await prisma.payment.findUnique({ where: { id: rowId } })) return false;
  if (b.payMethod === 'card' && b.intentId) {
    if (!stripe) throw new AppError(503, 'STRIPE_UNAVAILABLE', 'Refund pending: payments are not configured');
    await stripe.refunds.create({ payment_intent: b.intentId, amount }, { idempotencyKey: `refund_${id}_${reason}` });
  }
  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.payment.createMany({ skipDuplicates: true, data: [{
      id: rowId, orderId: id, provider: b.payMethod === 'card' ? 'stripe' : 'demo', providerPaymentIntentId: b.intentId,
      amountPaise: amount, currency: config.STRIPE_CURRENCY, status: 'refund_sent',
    }] });
    if (!row.count) return false;
    await tx.rentalBooking.update({ where: { id }, data: { refundedPaise: { increment: amount } } });
    await log(tx, id, 'refund_sent', 'system', reason);
    return true;
  });
  return created;
}

/** Stripe events for rentals. Idempotent by event id. */
export async function rentWebhook(event: { id: string; type: string; data: { object: unknown } }) {
  const obj = event.data.object as {
    id: string; amount: number; amount_received?: number; currency: string; metadata: Record<string, string>; object: string;
  };
  if (event.type !== 'payment_intent.succeeded' || obj.currency !== config.STRIPE_CURRENCY) return;
  const b = await prisma.rentalBooking.findUnique({ where: { id: obj.metadata.booking_id } });
  if (!b) return;
  const extendTo = obj.metadata.purpose === 'extend' ? obj.metadata.to : null;
  if (!extendTo && obj.amount !== total(b)) return;
  const receipt = await prisma.payment.createMany({ skipDuplicates: true, data: [{
    id: 'pay_' + event.id, eventId: event.id, orderId: b.id, providerPaymentIntentId: obj.id,
    amountPaise: obj.amount, currency: obj.currency, status: 'succeeded',
  }] });
  if (!receipt.count) return;
  if (extendTo) {
    await serial(b.id, () => applyExtension(b.id, extendTo, obj.amount)).catch(async (err) => {
      logger.warn({ bookingId: b.id, code: (err as AppError).code }, 'paid extension could not be applied');
      await requireStripe().refunds.create({ payment_intent: obj.id }, { idempotencyKey: `refund_ext_${event.id}` });
      await log(prisma, b.id, 'extension_refunded', 'system', 'dates were taken while paying');
    });
    return;
  }
  if (b.status === 'reserved') {
    await move(prisma, b, 'paid', 'system', 'stripe payment', { paidPaise: obj.amount, payMethod: 'card', intentId: obj.id, heldUntil: null });
  } else if (b.status === 'cancelled') {
    // The hold ran out while they were paying: take nothing.
    await prisma.rentalBooking.update({ where: { id: b.id }, data: { paidPaise: obj.amount, payMethod: 'card', intentId: obj.id } });
    await refund(b.id, 'cancel', obj.amount);
  } else if (b.intentId !== obj.id) {
    // Already paid another way: this card money goes straight back.
    await requireStripe().refunds.create({ payment_intent: obj.id }, { idempotencyKey: `refund_twice_${obj.id}` });
    await log(prisma, b.id, 'second_payment_refunded', 'system', obj.id);
  }
}

export async function cancel(userId: string, id: string, asOps = false) {
  const b = asOps ? await find(id) : await own(userId, id);
  await prisma.$transaction(async (tx) => {
    await move(tx, b, 'cancelled', userId);
    await unblock(tx, id);
    // Only the booking that took the unit out may put it back: a future one must not free it.
    if (['checked_out', 'delivering', 'delivery_failed'].includes(b.status)) {
      await tx.rentalAsset.updateMany({ where: { tag: b.assetTag, status: 'out' }, data: { status: 'in_hub' } });
    }
  });
  // The booking is cancelled either way; the clock retries a refund the provider did not take.
  await refund(id, 'cancel', b.paidPaise).catch(() => logger.warn({ bookingId: id }, 'cancel refund pending'));
}

async function applyExtension(id: string, to: string, paid: number) {
  const b = await find(id);
  const item = await itemOr404(b.itemId);
  const q = quoteFor(item, ymd(b.fromDate), to);
  // Money paid for an older price or for a rental that is no longer in use goes back.
  if (b.status !== 'in_use' || to <= ymd(b.toDate) || paid !== q.rent - b.rentPaise) {
    throw new AppError(409, 'EXTEND_BLOCKED', 'The rental changed, ask for the new price');
  }
  await prisma.$transaction(async (tx) => {
    await lockItem(tx, b.itemId);
    await unblock(tx, b.id);
    if (!await block(tx, b.assetTag, b.id, ymd(b.fromDate), to, item.cleaningDays)) {
      throw new AppError(409, 'EXTEND_BLOCKED', 'Someone else has booked it after you');
    }
    await tx.rentalBooking.update({ where: { id: b.id }, data: {
      toDate: toDate(to), rentPaise: q.rent, dueAt: dueAt(to, b.tz), paidPaise: { increment: paid } } });
    await log(tx, b.id, 'extended', b.userId, to);
  });
}

export const extend = (userId: string, id: string, to: string, method: 'card' | 'demo' = 'demo') => serial(id, async () => {
  const b = await own(userId, id);
  if (b.status !== 'in_use') throw new AppError(409, 'ILLEGAL_STATE', 'Only a rental in use can be extended', { status: b.status });
  if (to <= ymd(b.toDate)) throw new AppError(422, 'BAD_DATES', 'Pick a later date');
  const item = await itemOr404(b.itemId);
  const extra = quoteFor(item, ymd(b.fromDate), to).rent - b.rentPaise;
  // Check the next booking first: nobody pays for dates they cannot have.
  const clash = await prisma.$queryRaw<unknown[]>`
    SELECT 1 FROM rental_blocks WHERE asset_tag=${b.assetTag} AND booking_id IS DISTINCT FROM ${id}
      AND blocked && daterange(${ymd(b.fromDate)}::date, ${addDays(to, item.cleaningDays + 1)}::date, '[)') LIMIT 1`;
  if (clash.length) throw new AppError(409, 'EXTEND_BLOCKED', 'Someone else has booked it after you');
  if (method === 'card' && extra > 0) return { extra, ...await intent(extra, { booking_id: id, purpose: 'extend', to }, `ext_${id}_${to}`) };
  await applyExtension(id, to, extra);
  return { paid: true, extra };
});

export async function extendQuote(userId: string, id: string, to: string) {
  const b = await own(userId, id);
  const item = await itemOr404(b.itemId);
  return { to, extra: quoteFor(item, ymd(b.fromDate), to).rent - b.rentPaise, unit: 'paise' };
}

// ---- return slot and late fees ----------------------------------------------------------------
export function lateFee(b: RentalBooking, dayPaise: number, now = new Date()) {
  if (b.feesPaused) return b.lateFeePaise;
  // A booked slot freezes the clock: if we miss it, that is not the customer's fault.
  const stop = b.slotFrom && !b.customerAbsent ? Math.min(b.slotFrom.getTime(), now.getTime()) : now.getTime();
  const days = Math.max(0, Math.ceil((stop - graceEnd(b).getTime()) / DAY));
  return Math.min(Math.min(days, MAX_LATE_DAYS) * dayPaise, b.depositPaise);
}

export async function bookReturn(userId: string, id: string, slot: { from: string; to: string }, now = new Date()) {
  let b = await own(userId, id);
  const asked = new Date(slot.from), to = new Date(slot.to);
  // A slot cannot start in the past, or booking one would wipe the late fee already owed.
  const from = asked < now ? now : asked;
  if (!(from < to) || to <= now || from.getTime() > now.getTime() + 30 * DAY) throw new AppError(422, 'BAD_SLOT', 'Pick a time from now');
  if (b.status === 'return_booked') {
    await prisma.rentalBooking.update({ where: { id }, data: { slotFrom: from, slotTo: to, customerAbsent: false } });
    await log(prisma, id, 'slot_changed', userId, undefined, now);
    return;
  }
  b = await move(prisma, b, 'return_booked', userId, undefined, { slotFrom: from, slotTo: to, customerAbsent: false }, now);
  await changed(b);
}

export async function cancelReturn(userId: string, id: string) {
  const b = await own(userId, id);
  if (b.status !== 'return_booked') throw new AppError(409, 'ILLEGAL_STATE', 'No pickup is booked', { status: b.status });
  await move(prisma, b, 'in_use', userId, 'slot cancelled', { slotFrom: null, slotTo: null });
}

// ---- hub and rider ------------------------------------------------------------------------------
export interface Staff { id: string; role: string; hubId: string | null }
async function forHub(staff: Staff, id: string) {
  const b = await find(id);
  if (staff.role === 'hub_staff' && b.hubId !== staff.hubId) throw new AppError(403, 'FORBIDDEN', 'This rental belongs to another hub');
  return b;
}
function sameTag(b: RentalBooking, tag: string) {
  if (tag.trim().toUpperCase() !== b.assetTag) throw new AppError(409, 'WRONG_TAG', 'That tag does not match this booking');
}
function allParts(item: RentalItem, parts: string[]) {
  const missing = (item.parts as string[]).filter((p) => !parts.includes(p));
  return missing;
}

/** Faces are blurred before anything is stored; if the check is down, nothing is kept. */
export async function addPhoto(staff: Staff, id: string, stage: 'out' | 'pickup' | 'in', file: Buffer, now = new Date()) {
  const { status } = await forHub(staff, id);
  // Evidence is only taken while it can still be true: no "before" photo after the item has come back.
  const open = { out: ['paid', 'checked_out'], pickup: ['in_use', 'return_booked', 'late'], in: ['picked_up', 'delivery_failed', 'damage_review'] }[stage];
  if (!open.includes(status)) throw new AppError(409, 'ILLEGAL_STATE', 'Too late or too early for that photo', { status });
  const out = await mlFetch<{ content: string }>('/ml/v1/pod/check', {
    method: 'POST',
    body: JSON.stringify({ content: file.toString('base64'), recent: [], gps: { lat: 0, lng: 0 }, drop: { lat: 0, lng: 0 },
      captured_at: now.toISOString(), arrived_at: now.toISOString() }),
  }, 30000);
  const photoId = newId('pod');
  const blurred = Buffer.from(out.content, 'base64');
  await storeFile(photoId, { buffer: blurred, mimetype: 'image/jpeg' } as Express.Multer.File);
  try {
    await prisma.$transaction([
      prisma.upload.create({ data: { id: photoId, userId: staff.id, kind: 'rental', storageKey: 'delivery-photos/' + photoId, mime: 'image/jpeg', sizeBytes: blurred.length } }),
      prisma.rentalPhoto.create({ data: { id: photoId, bookingId: id, stage, byUserId: staff.id, at: now } }),
    ]);
  } catch (err) {
    await removeFile(photoId);
    throw err;
  }
  return { photo_id: photoId };
}
const photoCount = (bookingId: string, stage: string | string[]) =>
  prisma.rentalPhoto.count({ where: { bookingId, stage: { in: [stage].flat() } } });

export async function checkOut(staff: Staff, id: string, input: { tag: string; parts: string[] }) {
  let b = await forHub(staff, id);
  sameTag(b, input.tag);
  if (['checked_out', 'delivering', 'in_use'].includes(b.status)) return; // sent twice from offline
  const unit = await prisma.rentalAsset.findUniqueOrThrow({ where: { tag: b.assetTag } });
  if (unit.status !== 'in_hub' || unit.needsCheck) {
    throw new AppError(409, 'UNIT_NOT_READY', unit.needsCheck ? 'This unit needs its safety check first' : 'This unit has not been cleaned and checked in');
  }
  const missing = allParts(await itemOr404(b.itemId), input.parts);
  if (missing.length) throw new AppError(422, 'PART_MISSING', 'Tick every part before it leaves', { missing });
  if (!await photoCount(id, 'out')) throw new AppError(422, 'PHOTOS_REQUIRED', 'Take the photos first');
  b = await move(prisma, b, 'checked_out', staff.id);
  await prisma.rentalAsset.update({ where: { tag: b.assetTag }, data: { status: 'out' } });
  await changed(b);
}

export async function sendOut(staff: Staff, id: string) {
  const b = await forHub(staff, id);
  if (b.status === 'delivering') return;
  await changed(await move(prisma, b, 'delivering', staff.id));
}

export async function delivered(staff: Staff, id: string, ok: boolean, now = new Date()) {
  const b = await forHub(staff, id);
  if (b.status === (ok ? 'in_use' : 'delivery_failed')) return;
  if (!ok) return void await changed(await move(prisma, b, 'delivery_failed', staff.id, undefined, {}, now));
  const next = await move(prisma, b, 'in_use', staff.id, undefined, { deliveredAt: now }, now);
  // Dates start when it actually arrives: a late delivery moves the return date, if the unit is free.
  const today = localToday(b.tz, now);
  if (today > ymd(b.fromDate)) {
    const item = await itemOr404(b.itemId);
    const to = addDays(today, dayDiff(ymd(b.fromDate), ymd(b.toDate)));
    await prisma.$transaction(async (tx) => {
      await unblock(tx, id);
      if (await block(tx, b.assetTag, id, today, to, item.cleaningDays)) {
        await tx.rentalBooking.update({ where: { id }, data: { fromDate: toDate(today), toDate: toDate(to), dueAt: dueAt(to, b.tz) } });
      } else {
        await block(tx, b.assetTag, id, ymd(b.fromDate), ymd(b.toDate), item.cleaningDays);
      }
    });
  }
  await changed(next);
}

export async function pickup(staff: Staff, id: string, input: { tag: string; parts: string[]; code: string }, now = new Date()) {
  const b = await forHub(staff, id);
  sameTag(b, input.tag);
  if (['picked_up', 'inspecting', 'damage_review', 'settled', 'closed'].includes(b.status)) return { receipt: receipt(b) };
  if (input.code !== b.pickupCode) throw new AppError(409, 'WRONG_CODE', 'The code does not match');
  if (!await photoCount(id, 'pickup')) throw new AppError(422, 'PHOTOS_REQUIRED', 'Take the photo first');
  const item = await itemOr404(b.itemId);
  const fee = lateFee({ ...b, slotFrom: b.status === 'return_booked' ? b.slotFrom : null }, item.dayPaise, now);
  const next = await move(prisma, b, 'picked_up', staff.id, undefined, { lateFeePaise: fee }, now);
  await changed(next);
  return { receipt: receipt(next), parts_missing: allParts(item, input.parts) };
}
const receipt = (b: RentalBooking) => ({ booking_id: b.id, tag: b.assetTag, late_fee: b.lateFeePaise });

export async function customerAbsent(staff: Staff, id: string) {
  const b = await forHub(staff, id);
  if (b.status !== 'return_booked') throw new AppError(409, 'ILLEGAL_STATE', 'No pickup is booked');
  await prisma.rentalBooking.update({ where: { id }, data: { customerAbsent: true } });
  await log(prisma, id, 'customer_absent', staff.id);
}

/** What goes back: everything if we never delivered it, otherwise the deposit less charges. */
const owed = (b: RentalBooking, keep: number) =>
  (b.inspection as { failed_delivery?: boolean } | null)?.failed_delivery ? b.paidPaise : b.depositPaise - keep;

/** Refund the deposit less approved charges. Charges can never pass the deposit. */
async function settle(b: RentalBooking, actor: string, reason: string, now = new Date()) {
  const damage = (b.decision as { amount?: number } | null)?.amount ?? 0;
  const keep = Math.min(b.depositPaise, b.lateFeePaise + damage);
  const item = await itemOr404(b.itemId);
  const next = await move(prisma, b, 'settled', actor, reason, { settledAt: now, replyBy: null }, now);
  await prisma.rentalAsset.update({ where: { tag: b.assetTag }, data: { status: 'cleaning', needsCheck: item.walkingAid } });
  await refund(b.id, 'deposit', owed(b, keep)).catch(() => logger.warn({ bookingId: b.id }, 'deposit refund pending'));
  await changed(next);
  return next;
}

export async function inspect(
  staff: Staff, id: string,
  input: { result: 'fine' | 'dirty' | 'missing' | 'damaged'; parts: string[]; note?: string; suggested_amount?: number },
  now = new Date(),
) {
  let b = await forHub(staff, id);
  if (b.inspectedAt) return; // sent twice from offline
  if (!['picked_up', 'delivery_failed'].includes(b.status)) throw new AppError(409, 'ILLEGAL_STATE', 'Nothing to check in', { status: b.status });
  const failed = b.status === 'delivery_failed';
  if ((input.result === 'damaged' || input.result === 'missing') && !await photoCount(id, 'in')) {
    throw new AppError(422, 'PHOTOS_REQUIRED', 'Take a photo of what changed');
  }
  b = await move(prisma, b, 'inspecting', staff.id, undefined,
    { receivedAt: now, inspectedAt: now, inspectedBy: staff.id, inspection: { ...input, failed_delivery: failed } as Prisma.InputJsonValue }, now);
  await prisma.rentalAsset.update({ where: { tag: b.assetTag }, data: { condition: input.result === 'damaged' ? 'damaged' : 'good' } });
  // The customer never had it, so nothing that is wrong with it is theirs to pay for.
  if (failed || input.result === 'fine' || input.result === 'dirty') await settle(b, staff.id, input.result, now);
  else await changed(await move(prisma, b, 'damage_review', staff.id, input.result, {}, now));
}

export interface Decision { decision: 'normal_wear' | 'repair' | 'missing_part' | 'replace'; amount?: number; reason?: string; current_value?: number }

/** A charge needs both photos, a reason, an amount and a second named person. */
export async function decide(userId: string, id: string, input: Decision, now = new Date()) {
  const b = await find(id);
  if (!['damage_review', 'lost_review'].includes(b.status)) throw new AppError(409, 'ILLEGAL_STATE', 'No decision is waiting', { status: b.status });
  const decider = (await prisma.user.findUnique({ where: { id: userId } }))?.name ?? userId;
  if (input.decision === 'normal_wear') {
    const next = await prisma.rentalBooking.update({ where: { id }, data: { decision: { ...input, amount: 0, by: userId, by_name: decider, at: now.toISOString() } } });
    await settle(next, userId, 'normal wear', now);
    return;
  }
  if (userId === b.inspectedBy) throw new AppError(403, 'SECOND_PERSON_NEEDED', 'Someone else must approve this charge');
  if (b.status === 'damage_review' && (!await photoCount(id, 'out') || !await photoCount(id, 'in'))) {
    throw new AppError(422, 'PHOTOS_REQUIRED', 'Both photos are needed');
  }
  if (!input.reason?.trim()) throw new AppError(422, 'REASON_REQUIRED', 'Write the reason');
  if (!input.amount || input.amount <= 0) throw new AppError(422, 'AMOUNT_REQUIRED', 'Enter the amount');
  // The lower of real repair cost and current value, and never more than what is left of the deposit.
  const amount = Math.min(input.amount, input.current_value ?? input.amount, b.depositPaise - b.lateFeePaise);
  await prisma.rentalBooking.update({ where: { id }, data: {
    decision: { ...input, amount, by: userId, by_name: decider, at: now.toISOString() },
    reply: { agree: null }, replyBy: new Date(now.getTime() + 48 * HOUR),
  } });
  await log(prisma, id, 'damage_decided', userId, input.reason, now);
  await changed(b);
}

export async function damageReply(userId: string, id: string, input: { agree: boolean; message?: string }, now = new Date()) {
  const b = await own(userId, id);
  if (!b.decision || !['damage_review', 'lost_review'].includes(b.status)) throw new AppError(409, 'ILLEGAL_STATE', 'Nothing to reply to');
  // A "no" stops the clock: a person has to look again before any money is kept.
  const next = await prisma.rentalBooking.update({ where: { id }, data: {
    reply: { agree: input.agree, message: input.message ?? null, at: now.toISOString() }, replyBy: input.agree ? b.replyBy : null } });
  await log(prisma, id, input.agree ? 'damage_agreed' : 'damage_disputed', userId, undefined, now);
  if (input.agree) await settle(next, userId, 'agreed by customer', now);
}

export async function pauseFees(userId: string, id: string, paused: boolean, now = new Date()) {
  const b = await find(id);
  if (['settled', 'closed', 'cancelled'].includes(b.status)) throw new AppError(409, 'ILLEGAL_STATE', 'This rental is finished');
  const item = await itemOr404(b.itemId);
  await prisma.rentalBooking.update({ where: { id }, data: { feesPaused: paused, ...(paused ? { lateFeePaise: lateFee(b, item.dayPaise, now) } : {}) } });
  await log(prisma, id, paused ? 'fees_paused' : 'fees_resumed', userId, undefined, now);
}

// ---- units ------------------------------------------------------------------------------------
async function unit(staff: Staff, tag: string) {
  const a = await prisma.rentalAsset.findUnique({ where: { tag } });
  if (!a || (staff.role === 'hub_staff' && a.hubId !== staff.hubId)) throw new AppError(404, 'UNIT_NOT_FOUND', 'Unit not found at this hub');
  return a;
}
const audit = (userId: string, action: string, tag: string) =>
  prisma.auditLog.create({ data: { actorUserId: userId, action, entity: 'rental_asset', entityId: tag } });

export async function cleaned(staff: Staff, tag: string) {
  const a = await unit(staff, tag);
  if (!['cleaning', 'repair'].includes(a.status)) return;
  await prisma.$executeRaw`DELETE FROM rental_blocks WHERE asset_tag=${tag} AND kind='repair' AND booking_id IS NULL`;
  await prisma.rentalAsset.update({ where: { tag }, data: { status: 'in_hub' } });
  await audit(staff.id, 'rental_cleaned', tag);
}

/** Walking aids need a trained checker (setting `rental_checkers`) or an admin. */
export async function safetyCheck(staff: Staff, tag: string) {
  await unit(staff, tag);
  const checkers = ((await prisma.setting.findUnique({ where: { key: 'rental_checkers' } }))?.value as string[] | undefined) ?? [];
  if (staff.role !== 'admin' && !checkers.includes(staff.id)) throw new AppError(403, 'NOT_A_CHECKER', 'A trained checker must do this');
  await prisma.rentalAsset.update({ where: { tag }, data: { needsCheck: false, condition: 'good' } });
  await audit(staff.id, 'rental_safety_check', tag);
}

export async function repair(staff: Staff, tag: string, until: string, now = new Date()) {
  const a = await unit(staff, tag);
  const from = localToday('Asia/Kolkata', now);
  if (until < from) throw new AppError(422, 'BAD_DATES', 'Pick a date from today');
  if (!await block(prisma, a.tag, null, from, until, 0, 'repair')) throw new AppError(409, 'UNIT_TAKEN', 'Move its bookings first');
  await prisma.rentalAsset.update({ where: { tag }, data: { status: 'repair' } });
  await audit(staff.id, 'rental_repair', tag);
}

export async function moveUnit(userId: string, id: string, tag: string) {
  const b = await find(id);
  if (!['reserved', 'paid'].includes(b.status)) throw new AppError(409, 'ILLEGAL_STATE', 'It has already left the hub');
  if (!await moveTo(b, tag)) throw new AppError(409, 'UNIT_TAKEN', `${tag} is not free for those dates`);
  await log(prisma, id, 'unit_moved', userId, tag);
}

async function moveTo(b: RentalBooking, tag: string) {
  const [item, target] = await Promise.all([itemOr404(b.itemId), prisma.rentalAsset.findUnique({ where: { tag } })]);
  if (!target || target.itemId !== b.itemId || ['retired', 'repair'].includes(target.status)) return false;
  return prisma.$transaction(async (tx) => {
    await lockItem(tx, b.itemId);
    // Insert first: if the target is taken, the old block stays as it was.
    const ok = await tx.$executeRaw`
      INSERT INTO rental_blocks (asset_tag, kind, booking_id, blocked)
      VALUES (${tag}, 'booking', ${b.id}, daterange(${ymd(b.fromDate)}::date, ${addDays(ymd(b.toDate), item.cleaningDays + 1)}::date, '[)'))
      ON CONFLICT DO NOTHING`;
    if (!ok) return false;
    await tx.$executeRaw`DELETE FROM rental_blocks WHERE booking_id=${b.id} AND asset_tag=${b.assetTag}`;
    await tx.rentalBooking.update({ where: { id: b.id }, data: { assetTag: tag, hubId: target.hubId } });
    return true;
  });
}

// ---- clock ----------------------------------------------------------------------------------------
async function once(bookingId: string, what: string, now: Date, reason?: string) {
  if (await prisma.rentalEvent.findFirst({ where: { bookingId, what } })) return false;
  await log(prisma, bookingId, what, 'system', reason, now);
  const body = REMINDERS[what];
  if (body) {
    const { userId } = await find(bookingId);
    push([userId], 'customer', { title: 'SkyDrop rental', body: `${bookingId}: ${body}`, data: { kind: 'rental', id: bookingId } });
  }
  return true;
}
const REMINDERS: Record<string, string> = {
  reminder_due_2d: 'due back in two days.', reminder_due_today: 'due back today. Book a pickup.',
  reminder_late: 'is late. Book a pickup to stop the late fee.', needs_new_dates: 'needs new dates. Open the app.',
};

/** Holds, reminders, lateness, lost, reply deadlines and photo retention. Running it twice changes nothing. */
export async function rentSweep(now = new Date()) {
  for (const b of await prisma.rentalBooking.findMany({ where: { status: 'reserved', heldUntil: { lt: now } } })) {
    await prisma.$transaction(async (tx) => {
      await move(tx, b, 'cancelled', 'system', 'payment time ran out', {}, now);
      await unblock(tx, b.id);
    });
  }

  for (let b of await prisma.rentalBooking.findMany({ where: { status: { in: ['in_use', 'return_booked', 'late'] } } })) {
    const item = await itemOr404(b.itemId);
    const today = localToday(b.tz, now);
    const due = ymd(b.toDate);
    if (today === addDays(due, -2)) await once(b.id, 'reminder_due_2d', now);
    if (today === due) await once(b.id, 'reminder_due_today', now);
    const fee = lateFee(b, item.dayPaise, now);
    if (now > graceEnd(b) && b.status !== 'late') {
      // A slot booked in time and not missed by the customer keeps them out of "late".
      const ours = b.status === 'return_booked' && b.slotFrom && b.slotFrom <= graceEnd(b) && !b.customerAbsent;
      // A new slot booked after being late stays until it is missed.
      if (!ours && (b.status === 'in_use' || (b.slotTo && b.slotTo < now))) b = await move(prisma, b, 'late', 'system', undefined, { slotFrom: null, slotTo: null }, now);
    }
    if (fee !== b.lateFeePaise) b = await prisma.rentalBooking.update({ where: { id: b.id }, data: { lateFeePaise: fee } });
    if (b.status !== 'late') continue;
    await once(b.id, 'reminder_late', now);

    // Someone is waiting for this unit: give them another, or ask them to choose.
    const waiting = await prisma.rentalBooking.findMany({
      where: { assetTag: b.assetTag, id: { not: b.id }, status: { in: ['reserved', 'paid'] }, fromDate: { lte: toDate(addDays(today, 1)) } },
    });
    for (const next of waiting) {
      const others = await prisma.rentalAsset.findMany({ where: { itemId: b.itemId, hubId: next.hubId, tag: { not: b.assetTag } } });
      let moved = false;
      for (const other of others) if ((moved = await moveTo(next, other.tag))) break;
      if (moved) await once(next.id, 'moved_to_another_unit', now);
      else if (await once(next.id, 'needs_new_dates', now)) await publish('ops', { type: 'alert', level: 'warning', code: 'RENT_NEXT_CUSTOMER', id: next.id });
    }

    if (now.getTime() - b.dueAt.getTime() >= 7 * DAY) {
      await move(prisma, b, 'lost_review', 'system', 'seven days late', {}, now);
      await publish('ops', { type: 'alert', level: 'warning', code: 'RENT_LOST_REVIEW', id: b.id });
    }
  }

  for (const b of await prisma.rentalBooking.findMany({ where: { status: { in: ['damage_review', 'lost_review'] }, replyBy: { lt: now } } })) {
    await settle(b, 'system', 'no reply within 48 hours', now);
  }
  for (const b of await prisma.rentalBooking.findMany({ where: { status: 'settled' } })) {
    const keep = Math.min(b.depositPaise, b.lateFeePaise + ((b.decision as { amount?: number } | null)?.amount ?? 0));
    // Retry a refund the provider did not take; close after a day, but never while money is still owed.
    if (await refund(b.id, 'deposit', owed(b, keep)).then(() => false, () => true)) continue;
    if (b.settledAt && now.getTime() - b.settledAt.getTime() >= DAY) await move(prisma, b, 'closed', 'system', undefined, {}, now);
  }

  for (const b of await prisma.rentalBooking.findMany({ where: { status: 'cancelled', paidPaise: { gt: 0 } } })) {
    if (b.refundedPaise < b.paidPaise) await refund(b.id, 'cancel', b.paidPaise).catch(() => undefined);
  }

  const old = await prisma.rentalBooking.findMany({ where: { settledAt: { lt: new Date(now.getTime() - 90 * DAY) } }, select: { id: true } });
  for (const photo of await prisma.rentalPhoto.findMany({ where: { bookingId: { in: old.map((b) => b.id) } } })) {
    await removeFile(photo.id);
    await prisma.upload.deleteMany({ where: { id: photo.id } });
    await prisma.rentalPhoto.delete({ where: { id: photo.id } });
  }
}

export function startRentClock() {
  const run = async () => {
    try { await rentSweep(); }
    catch (err) { logger.error({ err }, 'Rental sweep failed'); }
    finally { setTimeout(run, 60_000).unref(); }
  };
  void run();
}

// ---- views --------------------------------------------------------------------------------------
export async function view(b: RentalBooking, now = new Date()) {
  const [item, events, photos] = await Promise.all([
    itemOr404(b.itemId),
    prisma.rentalEvent.findMany({ where: { bookingId: b.id }, orderBy: { id: 'asc' } }),
    prisma.rentalPhoto.findMany({ where: { bookingId: b.id }, orderBy: { at: 'asc' } }),
  ]);
  const decision = b.decision as (Decision & { by_name?: string; at?: string }) | null;
  return {
    id: b.id, status: b.status, item: { id: item.id, name: item.name, parts: item.parts as string[] }, tag: b.assetTag,
    from: ymd(b.fromDate), to: ymd(b.toDate), return_by: b.dueAt.toISOString(),
    days_left: Math.max(0, dayDiff(localToday(b.tz, now), ymd(b.toDate))),
    money: {
      rent: b.rentPaise, delivery: b.deliveryPaise, pickup: b.pickupPaise, deposit: b.depositPaise, paid: b.paidPaise,
      refunded: b.refundedPaise, late_fee: b.lateFeePaise, late_fee_per_day: item.dayPaise,
      late_fee_cap: Math.min(MAX_LATE_DAYS * item.dayPaise, b.depositPaise), unit: 'paise',
    },
    held_until: b.heldUntil?.toISOString() ?? null,
    slot: b.slotFrom ? { from: b.slotFrom.toISOString(), to: b.slotTo!.toISOString() } : null,
    pickup_code: ['return_booked', 'late'].includes(b.status) ? b.pickupCode : null,
    damage: decision?.decision ? {
      decision: decision.decision, amount: decision.amount, reason: decision.reason ?? null, decided_by: decision.by_name ?? null,
      reply_by: b.replyBy?.toISOString() ?? null, reply: b.reply,
      photos: await Promise.all(photos.filter((p) => p.stage !== 'pickup').map(async (p) => ({ stage: p.stage, at: p.at.toISOString(), url: await signedFile(p.id) }))),
    } : null,
    timeline: events.map((e) => ({ at: e.at.toISOString(), what: e.what })),
  };
}

export async function getBooking(userId: string, id: string) {
  return view(await own(userId, id));
}
export async function myBookings(userId: string) {
  const rows = await prisma.rentalBooking.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 });
  return { items: await Promise.all(rows.map((b) => view(b))), next_cursor: null };
}

/** What the hub and the rider need. Never who rents or why. */
export async function hubRentals(staff: Staff) {
  const hubId = staff.role === 'hub_staff' ? staff.hubId! : undefined;
  const [rows, units, items] = await Promise.all([
    prisma.rentalBooking.findMany({
      where: { hubId, status: { in: ['paid', 'checked_out', 'delivering', 'delivery_failed', 'return_booked', 'late', 'picked_up'] } },
      orderBy: { fromDate: 'asc' }, take: 100,
    }),
    prisma.rentalAsset.findMany({ where: { hubId, OR: [{ status: { in: ['cleaning', 'repair'] } }, { needsCheck: true }] }, orderBy: { tag: 'asc' } }),
    prisma.rentalItem.findMany(),
  ]);
  const photos = await prisma.rentalPhoto.findMany({ where: { bookingId: { in: rows.map((b) => b.id) } } });
  return {
    items: await Promise.all(rows.map(async (b) => {
      const item = items.find((i) => i.id === b.itemId)!;
      return {
        id: b.id, status: b.status, tag: b.assetTag, item: item.name, item_id: item.id, parts: item.parts as string[],
        weight_g: item.weightG, max_side_mm: item.maxSideMm, carrier: carrierFor(item),
        from: ymd(b.fromDate), to: ymd(b.toDate), slot: b.slotFrom ? { from: b.slotFrom.toISOString(), to: b.slotTo!.toISOString() } : null,
        photos: await Promise.all(photos.filter((p) => p.bookingId === b.id).map(async (p) => ({ id: p.id, stage: p.stage, at: p.at.toISOString(), url: await signedFile(p.id) }))),
      };
    })),
    units: units.map((u) => ({ tag: u.tag, item: items.find((i) => i.id === u.itemId)!.name, status: u.status, needs_check: u.needsCheck })),
  };
}

export async function board(from: string, to: string, now = new Date()) {
  const [assets, items, blocks, bookings] = await Promise.all([
    prisma.rentalAsset.findMany({ orderBy: { tag: 'asc' } }),
    prisma.rentalItem.findMany({ orderBy: { name: 'asc' } }),
    prisma.$queryRaw<{ tag: string; kind: string; booking_id: string | null; a: string; b: string }[]>`
      SELECT asset_tag AS tag, kind, booking_id, lower(blocked)::text a, upper(blocked)::text b FROM rental_blocks
      WHERE blocked && daterange(${from}::date, ${to}::date, '[]')`,
    prisma.rentalBooking.findMany({ where: { status: { not: 'cancelled' } } }),
  ]);
  const byId = new Map(bookings.map((b) => [b.id, b]));
  const today = localToday('Asia/Kolkata', now);
  const units = assets.map((a) => ({
    tag: a.tag, item_id: a.itemId, item: items.find((i) => i.id === a.itemId)!.name, hub_id: a.hubId, status: a.status,
    late: bookings.some((b) => b.assetTag === a.tag && ['late', 'lost_review'].includes(b.status)),
    blocks: blocks.filter((k) => k.tag === a.tag).map((k) => {
      const b = k.booking_id ? byId.get(k.booking_id) : undefined;
      return { kind: k.kind, booking_id: k.booking_id, from: b ? ymd(b.fromDate) : k.a, to: b ? ymd(b.toDate) : addDays(k.b, -1),
        ends_cleaning: addDays(k.b, -1), status: b?.status ?? null };
    }),
  })).sort((x, y) => Number(y.late) - Number(x.late) || x.tag.localeCompare(y.tag)); // late first
  const queue = bookings.filter((b) => ['damage_review', 'lost_review'].includes(b.status));
  const TRIP_COST_PAISE = 2500; // assumption: one rider trip
  return {
    today, from, to, units,
    damage: await Promise.all(queue.map(async (b) => ({
      ...await view(b, now),
      suggestion: b.inspection, inspected_by: b.inspectedBy,
      photos: await Promise.all((await prisma.rentalPhoto.findMany({ where: { bookingId: b.id }, orderBy: { at: 'asc' } }))
        .map(async (p) => ({ stage: p.stage, at: p.at.toISOString(), url: await signedFile(p.id) }))),
      history: (await prisma.rentalEvent.findMany({ where: { bookingId: b.id }, orderBy: { id: 'asc' } })).map((e) => ({ at: e.at.toISOString(), what: e.what, actor: e.actor })),
    }))),
    stats: items.map((i) => {
      const mine = bookings.filter((b) => b.itemId === i.id && ['settled', 'closed'].includes(b.status));
      const profit = mine.reduce((s, b) => s + b.rentPaise + b.deliveryPaise + b.pickupPaise
        + Math.min(b.depositPaise, b.lateFeePaise + ((b.decision as { amount?: number } | null)?.amount ?? 0)) - 2 * TRIP_COST_PAISE, 0);
      return {
        item_id: i.id, item: i.name, days_rented: mine.reduce((s, b) => s + dayDiff(ymd(b.fromDate), ymd(b.toDate)), 0),
        rentals: mine.length, profit_paise: profit,
        on_time_pct: mine.length ? Math.round(100 * mine.filter((b) => !b.lateFeePaise).length / mine.length) : null,
      };
    }),
  };
}
