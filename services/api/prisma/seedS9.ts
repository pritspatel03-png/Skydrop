// Loads the Sprint 9 synthetic data (S9-DA-01). Run: npm run seed (includes it) or npm run seed:s9.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { bookings, DEMO_TODAY, FIXED_BOOKINGS, HOSPITALS, plus, RENTAL_ITEMS, sosHistory, units, type Hub } from './s9data.js';

const rentFor = (days: number, i: { dayPaise: number; weekPaise: number }) =>
  Math.max(9900, Math.floor(days / 7) * i.weekPaise + Math.min((days % 7) * i.dayPaise, i.weekPaise));
const date = (d: string) => new Date(d + 'T00:00:00Z');
const due = (d: string) => new Date(d + 'T14:30:00Z'); // 20:00 IST

export async function loadSprint9(prisma: PrismaClient) {
  const hubs = await prisma.$queryRaw<Hub[]>`SELECT id, ST_Y(location::geometry) lat, ST_X(location::geometry) lng FROM hubs ORDER BY id`;
  // The demo records name Navrangpura first.
  hubs.sort((a, b) => Number(b.id === 'hub_navrangpura') - Number(a.id === 'hub_navrangpura'));
  await prisma.$executeRawUnsafe(`TRUNCATE sos_requests, sos_events, sos_vehicles, sos_kits, sos_timers, sos_handovers,
    organisations, org_members, org_sites, rental_items, rental_assets, rental_bookings, rental_blocks, rental_events,
    rental_photos, rental_misses`);
  await prisma.payment.deleteMany({ where: { orderId: { startsWith: 'RN-' } } });

  await prisma.rentalItem.createMany({ data: RENTAL_ITEMS });
  const stock = units(hubs);
  if (!stock.some((u) => u.tag === 'CR-07')) throw new Error('Fixed unit CR-07 is missing');
  await prisma.rentalAsset.createMany({ data: stock });
  // A few units are being cleaned or repaired.
  await prisma.rentalAsset.updateMany({ where: { tag: { in: ['BP-03', 'CA-02'] } }, data: { status: 'cleaning' } });
  await prisma.rentalAsset.updateMany({ where: { tag: { in: ['TK-02'] } }, data: { status: 'repair' } });

  const history = bookings(hubs, DEMO_TODAY, rentFor).filter((b) => !FIXED_BOOKINGS.some((f) => f.assetTag === b.assetTag && b.to >= plus(f.from, -3)));
  const rows = [
    ...history.map((b) => ({ ...b, userId: 'usr_sim_rent', paid: b.paidPaise, refunded: b.refundedPaise })),
    ...FIXED_BOOKINGS.map((f) => {
      const item = RENTAL_ITEMS.find((i) => i.id === f.itemId)!;
      const days = Math.round((date(f.to).getTime() - date(f.from).getTime()) / 86400_000);
      return { ...f, hubId: stock.find((u) => u.tag === f.assetTag)!.hubId, rentPaise: rentFor(days, item),
        depositPaise: item.depositPaise, lateFeePaise: 0, damagePaise: f.id === 'RN-0108' ? 250000 : 0 };
    }),
  ];
  await prisma.rentalBooking.createMany({ data: rows.map((b) => ({
    id: b.id, userId: b.userId, itemId: b.itemId, assetTag: b.assetTag, hubId: b.hubId, fromDate: date(b.from), toDate: date(b.to),
    status: b.status, tz: 'Asia/Kolkata', rentPaise: b.rentPaise, deliveryPaise: 2900, pickupPaise: 2900, depositPaise: b.depositPaise,
    paidPaise: b.paid, refundedPaise: b.refunded, payMethod: 'demo', dueAt: due(b.to), lateFeePaise: b.lateFeePaise, pickupCode: '4821',
    createdAt: date(plus(b.from, -1)),
    ...(b.status === 'closed' ? { settledAt: date(plus(b.to, 1)) } : {}),
    ...(b.id === 'RN-0108' ? { inspectedBy: 'usr_hubstaff', inspectedAt: new Date('2027-02-20T05:00:00Z'), replyBy: new Date('2027-02-22T05:00:00Z'),
      decision: { decision: 'repair', amount: 250000, reason: 'Lens cracked', by: 'usr_admin', by_name: 'Demo Admin', at: '2027-02-20T05:00:00Z' } } : {}),
  })) });
  for (const b of rows.filter((r) => r.status !== 'cancelled')) {
    const cleaning = RENTAL_ITEMS.find((i) => i.id === b.itemId)!.cleaningDays;
    await prisma.$executeRaw`INSERT INTO rental_blocks (asset_tag, kind, booking_id, blocked)
      VALUES (${b.assetTag}, 'booking', ${b.id}, daterange(${b.from}::date, ${plus(b.to, cleaning + 1)}::date, '[)')) ON CONFLICT DO NOTHING`;
  }
  await prisma.rentalAsset.updateMany({ where: { tag: { in: ['CR-01', 'PJ-02'] } }, data: { status: 'out' } });

  for (const h of HOSPITALS) {
    await prisma.organisation.create({ data: { id: h.id, name: h.name, status: h.status } });
    await prisma.orgSite.createMany({ data: h.sites.map(([name, lat, lng], i) => ({ id: `${h.id}_s${i + 1}`, orgId: h.id, name, lat, lng })) });
  }
  for (const [userId, orgId] of [['usr_demo_riya', 'org_riverside'], ['usr_demo_arjun', 'org_hillcrest']]) {
    if (await prisma.user.findUnique({ where: { id: userId } })) await prisma.orgMember.create({ data: { userId, orgId, role: 'requester' } });
  }

  await prisma.sosKit.createMany({ data: hubs.flatMap((h, n) => (['aed', 'first_aid_kit', 'foil_blanket', 'face_shield'] as const).flatMap((item) =>
    [1, 2, 3].map((i) => ({ id: `KIT-${item === 'aed' ? 'AED' : item === 'first_aid_kit' ? 'FAK' : item === 'foil_blanket' ? 'FOIL' : 'SHIELD'}-${n * 3 + i}`, hubId: h.id, itemId: item })))) });

  const requests = sosHistory(hubs, DEMO_TODAY);
  await prisma.sosRequest.createMany({ data: requests.map((r) => ({
    id: r.id, kind: r.kind, itemId: r.itemId, hubId: r.hubId, lat: r.lat, lng: r.lng, phone: r.phone, callChoice: r.callChoice,
    status: r.status, reason: r.reason, ringBack: r.callChoice === 'cannot_call', idemKey: `seed:${r.id}`,
    sentAt: new Date(r.sentAt), progressAt: new Date(r.sentAt), closedAt: new Date(r.sentAt),
  })) });
  await prisma.sosEvent.createMany({ data: requests.flatMap((r) => [
    { requestId: r.id, actor: 'requester', what: 'received', at: new Date(r.sentAt) },
    ...(r.unanswered ? [{ requestId: r.id, actor: 'system', what: 'supervisor_needed', at: new Date(Date.parse(r.sentAt) + 90_000) }] : []),
    ...Array.from({ length: r.duplicateTaps }, () => ({ requestId: r.id, actor: 'requester', what: 'repeat_tap', at: new Date(r.sentAt) })),
    { requestId: r.id, actor: 'system', what: r.status, at: new Date(Date.parse(r.sentAt) + 600_000) },
  ]) });

  await prisma.$executeRawUnsafe(`SELECT setval('sos_no', 400), setval('rental_no', 2000)`);
  // For the demand baseline (ml/jobs/rent_demand.py).
  const out = resolve(dirname(fileURLToPath(import.meta.url)), '../../../data/generated');
  mkdirSync(out, { recursive: true });
  writeFileSync(resolve(out, 'rent_bookings.csv'), ['id,item_id,from,to,days,late_days,status',
    ...history.map((b) => `${b.id},${b.itemId},${b.from},${b.to},${b.days},${b.lateDays},${b.status}`)].join('\n') + '\n');
  console.log(`  sprint 9: ${stock.length} rental units, ${rows.length} bookings, ${requests.length} SOS requests, ${HOSPITALS.length} hospitals (simulated data)`);
}

if (process.argv[1]?.endsWith('seedS9.ts')) {
  const prisma = new PrismaClient();
  const target = new URL(process.env.DATABASE_URL ?? '');
  if (!['localhost', '127.0.0.1'].includes(target.hostname) || process.env.NODE_ENV === 'production') {
    console.error('Refusing to reset Sprint 9 tables outside local development.');
    process.exit(1);
  }
  loadSprint9(prisma).catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
}
