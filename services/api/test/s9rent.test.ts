import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import * as rent from '../src/services/rent.js';
import { handleEvent } from '../src/services/payments.js';
import { activity } from '../src/services/activity.js';

const app = createApp();
const token = (id: string, role: string, hubId: string | null = null) =>
  `Bearer ${signAccess({ sub: id, role, hub_id: hubId, is_pharmacist: false })}`;
const DAY = 86400_000;
const today = rent.localToday('Asia/Kolkata');
const day = (n: number) => rent.addDays(today, n);
const staff = { id: 'usr_r_staff', role: 'hub_staff', hubId: 'hub_r' };
const second = 'usr_r_ops';
const later = (days: number, hour = 13) => rent.zoned(day(days), hour, 'Asia/Kolkata');

const item = (id: string, dayPaise: number, weekPaise: number, depositPaise: number, extra: object = {}) =>
  ({ id, name: id, category: 'test', dayPaise, weekPaise, depositPaise, weightG: 500, maxSideMm: 200, parts: ['body', 'bag'], about: 'x', cleaning: 'x', ...extra });
const ITEMS = [
  item('bp', 4000, 15000, 80000), item('crutches', 5000, 20000, 80000, { walkingAid: true }),
  item('projector', 30000, 120000, 400000), item('tent2', 10000, 45000, 180000),
];

beforeAll(async () => {
  await prisma.$executeRaw`INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
    VALUES ('hub_r','Rent Hub','x',ST_MakePoint(72.55,23.03)::geography,'00:00','00:00',now())`;
  for (const [id, role, phone, name] of [['usr_r_a', 'customer', '+919999909101', 'A'], ['usr_r_b', 'customer', '+919999909102', 'B'],
    ['usr_r_staff', 'hub_staff', '+919999909103', 'Staff'], ['usr_r_ops', 'admin', '+919999909104', 'Omar']] as const) {
    await prisma.user.create({ data: { id, role, phone, name, hubId: role === 'hub_staff' ? 'hub_r' : null } });
  }
  await prisma.rentalItem.createMany({ data: ITEMS });
  // Face blurring is the ML service's job; here it hands the bytes back.
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (_u, init) =>
    new Response(JSON.stringify({ content: JSON.parse(String(init?.body)).content }), { status: 200 }));
});
afterAll(() => vi.restoreAllMocks());
beforeEach(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE rental_bookings, rental_blocks, rental_events, rental_photos, rental_assets, rental_misses');
  await prisma.payment.deleteMany({ where: { orderId: { startsWith: 'RN-' } } });
  await prisma.rentalAsset.createMany({ data: ITEMS.map((i) => ({ tag: `${i.id.slice(0, 2).toUpperCase()}-01`, itemId: i.id, hubId: 'hub_r' })) });
});

const book = (itemId: string, from = day(2), to = day(9), user = 'usr_r_a') => rent.book(user, { item_id: itemId, from, to });
const paid = async (itemId: string, from?: string, to?: string) => {
  const b = await book(itemId, from, to);
  await rent.pay(b.userId, b.id, 'demo');
  return prisma.rentalBooking.findUniqueOrThrow({ where: { id: b.id } });
};
const jpeg = Buffer.from('ffd8ffe000', 'hex');
const row = (id: string) => prisma.rentalBooking.findUniqueOrThrow({ where: { id } });
async function inUse(itemId: string, from = day(0), to = day(7)) {
  const b = await paid(itemId, from, to);
  await rent.addPhoto(staff, b.id, 'out', jpeg);
  await rent.checkOut(staff, b.id, { tag: b.assetTag, parts: ['body', 'bag'] });
  await rent.sendOut(staff, b.id);
  await rent.delivered(staff, b.id, true);
  return row(b.id);
}
async function pickedUp(itemId: string) {
  const b = await inUse(itemId);
  await rent.bookReturn(b.userId, b.id, { from: later(7, 17).toISOString(), to: later(7, 19).toISOString() });
  await rent.addPhoto(staff, b.id, 'pickup', jpeg);
  await rent.pickup(staff, b.id, { tag: b.assetTag, parts: ['body', 'bag'], code: b.pickupCode }, later(7, 18));
  return row(b.id);
}

describe('S9-BE-05 items and availability', () => {
  it('AC1 eight simultaneous requests for the last unit create exactly one booking', async () => {
    const tries = await Promise.allSettled(Array.from({ length: 8 }, () => book('tent2')));
    expect(tries.filter((t) => t.status === 'fulfilled')).toHaveLength(1);
    const refused = tries.find((t) => t.status === 'rejected') as PromiseRejectedResult;
    expect(refused.reason.code).toBe('DATES_TAKEN');
    expect(refused.reason.details.nearest.length).toBeGreaterThan(0);
  });
  it('AC2 cleaning days cannot be booked; AC3 touching dates are allowed', async () => {
    await book('tent2', day(2), day(5));
    await expect(book('tent2', day(6), day(8))).rejects.toMatchObject({ code: 'DATES_TAKEN' }); // day 6 is cleaning
    await expect(book('tent2', day(7), day(9))).resolves.toBeTruthy();
    const av = await rent.availability('tent2', day(0), day(12));
    expect(av.taken[0]).toEqual({ from: day(2), to: day(10) });
  });
  it('AC4 a 280 mm item may fly; a 310 mm item gets a rider', () => {
    expect(rent.carrierFor({ weightG: 500, maxSideMm: 280, lithium: false })).toBe('drone');
    expect(rent.carrierFor({ weightG: 500, maxSideMm: 310, lithium: false })).toBe('rider');
    expect(rent.carrierFor({ weightG: 2400, maxSideMm: 100, lithium: false })).toBe('rider');
    expect(rent.carrierFor({ weightG: 100, maxSideMm: 100, lithium: true })).toBe('rider');
  });
});

describe('S9-BE-06 states, extend, late and lost', () => {
  it('AC1 every illegal move returns 409', async () => {
    const states = Object.keys(rent.RENT_MOVES);
    const b = await paid('bp');
    for (const from of states) {
      await prisma.rentalBooking.update({ where: { id: b.id }, data: { status: from } });
      if (from !== 'reserved' && from !== 'paid' && from !== 'checked_out') {
        await expect(rent.cancel('usr_r_a', b.id), from).rejects.toMatchObject({ status: 409 });
      }
      if (from !== 'checked_out' && from !== 'delivery_failed' && from !== 'delivering') {
        await expect(rent.sendOut(staff, b.id), from).rejects.toMatchObject({ status: 409 });
      }
    }
  });
  it('AC2 a pickup we miss adds no late fee', async () => {
    const b = await inUse('crutches');
    await rent.bookReturn(b.userId, b.id, { from: later(7, 17).toISOString(), to: later(7, 19).toISOString() });
    await rent.rentSweep(later(12));
    expect(await row(b.id)).toMatchObject({ status: 'return_booked', lateFeePaise: 0 });
  });
  it('AC3 extending into another booking fails with a clear message', async () => {
    const b = await inUse('crutches');
    await book('crutches', day(10), day(12), 'usr_r_b');
    await expect(rent.extend(b.userId, b.id, day(10))).rejects.toMatchObject({ code: 'EXTEND_BLOCKED' });
    await expect(rent.extend(b.userId, b.id, day(8))).resolves.toMatchObject({ extra: 5000 });
    expect((await row(b.id)).paidPaise).toBe(b.paidPaise + 5000);
  });
  it('AC4 running the jobs twice changes nothing the second time', async () => {
    const b = await inUse('crutches');
    await rent.rentSweep(later(10));
    const snapshot = async () => [await row(b.id), await prisma.rentalEvent.count()];
    const first = await snapshot();
    await rent.rentSweep(later(10));
    expect(await snapshot()).toEqual(first);
  });
  it('unpaid bookings end after 15 minutes and seven days late opens a lost review', async () => {
    const held = await book('bp');
    await rent.rentSweep(new Date(Date.now() + 16 * 60_000));
    expect((await row(held.id)).status).toBe('cancelled');
    const b = await inUse('crutches');
    await rent.rentSweep(later(9));
    await rent.rentSweep(later(15));
    expect((await row(b.id)).status).toBe('lost_review');
  });
});

describe('S9-BE-07 money', () => {
  const q = (id: string, days: number) => rent.quoteFor(ITEMS.find((i) => i.id === id)!, day(0), day(days));
  it('AC1 BP monitor, 7 days: pays ₹1,008, refund ₹800', async () => {
    expect(q('bp', 7)).toMatchObject({ pay_today: 100800, back_after_return: 80000 });
    const b = await pickedUp('bp');
    await rent.inspect(staff, b.id, { result: 'fine', parts: [] });
    expect((await row(b.id)).refundedPaise).toBe(80000);
  });
  it.each([[2, 70000], [20, 55000]])('AC2/3 crutches %i late days: refund %i paise', async (late, back) => {
    const b = await inUse('crutches');
    expect(b.paidPaise).toBe(105800);
    await rent.addPhoto(staff, b.id, 'pickup', jpeg);
    const at = later(7 + 1 + late, 11);
    await rent.rentSweep(at);
    await rent.pickup(staff, b.id, { tag: b.assetTag, parts: ['body', 'bag'], code: b.pickupCode }, at);
    await rent.inspect(staff, b.id, { result: 'fine', parts: [] });
    expect((await row(b.id)).refundedPaise).toBe(back);
  });
  it('AC4 projector 2 days, ₹2,500 repair: pays ₹4,658, refund ₹1,500', async () => {
    const b = await inUse('projector', day(0), day(2));
    expect(b.paidPaise).toBe(465800);
    await rent.bookReturn(b.userId, b.id, { from: later(2, 17).toISOString(), to: later(2, 19).toISOString() });
    await rent.addPhoto(staff, b.id, 'pickup', jpeg);
    await rent.pickup(staff, b.id, { tag: b.assetTag, parts: ['body', 'bag'], code: b.pickupCode }, later(2, 18));
    await rent.addPhoto(staff, b.id, 'in', jpeg);
    await rent.inspect(staff, b.id, { result: 'damaged', parts: [] });
    await rent.decide(second, b.id, { decision: 'repair', amount: 250000, reason: 'Lens cracked' });
    await rent.damageReply(b.userId, b.id, { agree: true });
    expect((await row(b.id)).refundedPaise).toBe(150000);
  });
  it('AC5 BP cancelled before dispatch: refund ₹1,008', async () => {
    const b = await paid('bp', day(2), day(9));
    await rent.cancel(b.userId, b.id);
    expect((await row(b.id)).refundedPaise).toBe(100800);
  });
  it('AC6 tent, 7 days: pays ₹2,308, refund ₹1,800', () => {
    expect(q('tent2', 7)).toMatchObject({ rent: 45000, delivery: 2900, pickup: 2900, pay_today: 230800, back_after_return: 180000, rental_cost: 50800, late_fee_per_day: 10000, late_fee_cap: 50000 });
  });
  it('price is whole weeks plus the smaller of extra days and one week, minimum ₹99', () => {
    const tent = ITEMS[3];
    expect(rent.rentFor(10, tent)).toBe(75000);
    expect(rent.rentFor(13, tent)).toBe(90000);
    expect(rent.rentFor(1, { dayPaise: 2000, weekPaise: 8000 })).toBe(9900);
  });

  const order = (id: string) => prisma.order.create({ data: { id, userId: 'usr_r_a', hubId: 'hub_r', dropPointId: 'dp_r', status: 'delivered',
    paymentStatus: 'paid', paymentMethod: 'card', totalPaise: 10000 } });
  it('AC7 a deposit refund does not cancel the rental or touch normal orders; a part refund stays part', async () => {
    await prisma.$executeRaw`INSERT INTO drop_points (id,name,type,location,"hubId","updatedAt") VALUES ('dp_r','L','locker',ST_MakePoint(72.55,23.04)::geography,'hub_r',now()) ON CONFLICT DO NOTHING`;
    await order('ord_r1');
    const b = await inUse('bp');
    const charge = (id: string, metadata: object, refunded: number, amount: number) => ({ id, type: 'charge.refunded', data: { object: {
      id: 'ch_' + id, object: 'charge', amount, amount_refunded: refunded, refunded: refunded === amount, currency: 'inr', payment_intent: 'pi_x', metadata } } });
    await handleEvent(charge('evt_rent', { booking_id: b.id }, 80000, 100800) as never);
    expect((await row(b.id)).status).toBe('in_use');
    await handleEvent(charge('evt_part', { order_id: 'ord_r1' }, 3000, 10000) as never);
    expect(await prisma.order.findUniqueOrThrow({ where: { id: 'ord_r1' } })).toMatchObject({ paymentStatus: 'part_refunded', status: 'delivered' });
  });
  it('AC8 the same webhook twice pays once and refunds once', async () => {
    const b = await book('bp');
    const event = { id: 'evt_pay_1', type: 'payment_intent.succeeded', data: { object: { id: 'pi_1', object: 'payment_intent', amount: 100800, currency: 'inr', metadata: { booking_id: b.id, purpose: 'booking' } } } };
    await handleEvent(event as never);
    await handleEvent(event as never);
    expect(await prisma.payment.count({ where: { orderId: b.id } })).toBe(1);
    await prisma.rentalBooking.update({ where: { id: b.id }, data: { payMethod: 'demo' } });
    await Promise.all([rent.refund(b.id, 'deposit', 80000), rent.refund(b.id, 'deposit', 80000)]);
    expect((await row(b.id)).refundedPaise).toBe(80000);
  });
});

describe('S9-BE-08 returns and damage', () => {
  async function damaged() {
    const b = await pickedUp('projector');
    await rent.addPhoto(staff, b.id, 'in', jpeg);
    await rent.inspect(staff, b.id, { result: 'damaged', parts: [] });
    return b;
  }
  it('AC1 no damage charge without photos, reason, amount and a second person', async () => {
    const b = await damaged();
    const ok = { decision: 'repair' as const, amount: 1000, reason: 'scratch' };
    await expect(rent.decide(staff.id, b.id, ok)).rejects.toMatchObject({ code: 'SECOND_PERSON_NEEDED' });
    await expect(rent.decide(second, b.id, { ...ok, reason: ' ' })).rejects.toMatchObject({ code: 'REASON_REQUIRED' });
    await expect(rent.decide(second, b.id, { ...ok, amount: 0 })).rejects.toMatchObject({ code: 'AMOUNT_REQUIRED' });
    await prisma.rentalPhoto.deleteMany({ where: { bookingId: b.id, stage: 'out' } });
    await expect(rent.decide(second, b.id, ok)).rejects.toMatchObject({ code: 'PHOTOS_REQUIRED' });
  });
  it('AC2 no money is kept before 48 hours end or the customer agrees', async () => {
    const b = await damaged();
    await rent.decide(second, b.id, { decision: 'repair', amount: 250000, reason: 'Lens cracked' });
    await rent.rentSweep(new Date(Date.now() + 47 * 3600_000));
    expect(await row(b.id)).toMatchObject({ status: 'damage_review', refundedPaise: 0 });
    await rent.rentSweep(new Date(Date.now() + 49 * 3600_000));
    expect(await row(b.id)).toMatchObject({ status: 'settled', refundedPaise: 150000 });
  });
  it('a disagreement stops the clock until a person looks again', async () => {
    const b = await damaged();
    await rent.decide(second, b.id, { decision: 'repair', amount: 250000, reason: 'Lens cracked' });
    await rent.damageReply(b.userId, b.id, { agree: false, message: 'It was like that' });
    await rent.rentSweep(new Date(Date.now() + 5 * DAY));
    expect((await row(b.id)).status).toBe('damage_review');
  });
  it('AC3 a unit cannot go out until cleaning and the safety check are done', async () => {
    const b = await pickedUp('crutches');
    await rent.inspect(staff, b.id, { result: 'fine', parts: [] });
    const next = await paid('crutches', day(12), day(14));
    await rent.addPhoto(staff, next.id, 'out', jpeg);
    const out = () => rent.checkOut(staff, next.id, { tag: next.assetTag, parts: ['body', 'bag'] });
    await expect(out()).rejects.toMatchObject({ code: 'UNIT_NOT_READY' });
    await rent.cleaned(staff, next.assetTag);
    await expect(out()).rejects.toMatchObject({ code: 'UNIT_NOT_READY' });
    await expect(rent.safetyCheck(staff, next.assetTag)).rejects.toMatchObject({ code: 'NOT_A_CHECKER' });
    await rent.safetyCheck({ ...staff, role: 'admin' }, next.assetTag);
    await expect(out()).resolves.toBeUndefined();
  });
  it('a wrong tag or code cannot continue, and a repeat send changes nothing', async () => {
    const b = await paid('bp', day(0), day(7));
    await expect(rent.checkOut(staff, b.id, { tag: 'ZZ-99', parts: [] })).rejects.toMatchObject({ code: 'WRONG_TAG' });
    const c = await inUse('tent2');
    await rent.bookReturn(c.userId, c.id, { from: later(7, 17).toISOString(), to: later(7, 19).toISOString() });
    await rent.addPhoto(staff, c.id, 'pickup', jpeg);
    const up = (code: string) => rent.pickup(staff, c.id, { tag: c.assetTag, parts: ['body', 'bag'], code });
    await expect(up('0000')).rejects.toMatchObject({ code: 'WRONG_CODE' });
    await up(c.pickupCode);
    await expect(up(c.pickupCode)).resolves.toBeTruthy();
  });
});

describe('S9-FE-02 activity and S9-FE-11 board', () => {
  it('pages through 60 mixed records once each, and never another person’s', async () => {
    await prisma.sosRequest.deleteMany({ where: { userId: { startsWith: 'usr_r_' } } });
    const at = Date.now();
    for (let i = 0; i < 30; i++) {
      await prisma.sosRequest.create({ data: { id: `SOS-9${String(i).padStart(3, '0')}`, itemId: 'aed', userId: 'usr_r_a', idemKey: `act${i}`, sentAt: new Date(at - i * 1000), progressAt: new Date() } });
      await prisma.rentalBooking.create({ data: { id: `RN-9${String(i).padStart(3, '0')}`, userId: i === 0 ? 'usr_r_b' : 'usr_r_a', itemId: 'bp', assetTag: 'BP-01', hubId: 'hub_r',
        fromDate: new Date(), toDate: new Date(), tz: 'Asia/Kolkata', rentPaise: 1, deliveryPaise: 1, pickupPaise: 1, depositPaise: 1, dueAt: new Date(), pickupCode: '1111', createdAt: new Date(at - i * 1000) } });
    }
    const seen: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await activity('usr_r_a', { limit: 7, cursor });
      seen.push(...page.items.map((i) => i.id));
      cursor = page.next_cursor ?? undefined;
    } while (cursor);
    expect(seen).toHaveLength(60); // 30 SOS + 29 rentals + the order above
    expect(new Set(seen).size).toBe(60);
    expect(seen).not.toContain('RN-9000');
  });
  it('another customer cannot read a booking; moving to a taken unit is refused; risk is never returned', async () => {
    const b = await paid('tent2', day(2), day(5));
    const get = (user: string) => request(app).get(`/api/v1/rent/bookings/${b.id}`).set('Authorization', token(user, 'customer'));
    expect((await get('usr_r_b')).status).toBe(404);
    const mine = await get('usr_r_a');
    expect(JSON.stringify(mine.body)).not.toMatch(/risk/i);
    await prisma.rentalAsset.create({ data: { tag: 'TE-02', itemId: 'tent2', hubId: 'hub_r' } });
    await rent.book('usr_r_b', { item_id: 'tent2', from: day(3), to: day(4) });
    await expect(rent.moveUnit(second, b.id, 'TE-02')).rejects.toMatchObject({ code: 'UNIT_TAKEN' });
    const board = await rent.board(day(0), day(20));
    expect(board.units.find((u) => u.tag === 'TE-01')!.blocks).toHaveLength(1);
  });
});
