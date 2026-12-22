import { describe, expect, it } from 'vitest';
import { bookings, FIXED_BOOKINGS, HOSPITALS, RATES, sosHistory, units, plus } from '../prisma/s9data.js';
import { rentFor } from '../src/services/rent.js';
import { loadSprint9 } from '../prisma/seedS9.js';
import { prisma } from '../src/lib/prisma.js';

const hubs = [{ id: 'hub_navrangpura', lat: 23.0375, lng: 72.56 }, { id: 'hub_satellite', lat: 23.03, lng: 72.512 }, { id: 'hub_maninagar', lat: 22.996, lng: 72.601 }];
const data = bookings(hubs, '2027-02-20', rentFor);

describe('S9-DA-01 synthetic data', () => {
  it('about 60 units, six months of bookings, 200 SOS requests, 4 hospitals', () => {
    expect(units(hubs)).toHaveLength(60);
    expect(data.length).toBeGreaterThan(300);
    expect(sosHistory(hubs, '2027-02-20')).toHaveLength(200);
    expect(HOSPITALS.map((h) => h.status).sort()).toEqual(['pending', 'suspended', 'verified', 'verified']);
    const lateShare = data.filter((b) => b.lateDays).length / data.length;
    expect(Math.abs(lateShare - RATES.late)).toBeLessThan(0.05);
  });
  it('AC1 bookings never overlap and money always adds up', () => {
    for (const u of units(hubs)) {
      const mine = data.filter((b) => b.assetTag === u.tag);
      for (let i = 1; i < mine.length; i++) expect(mine[i].from > plus(mine[i - 1].to, mine[i - 1].lateDays)).toBe(true);
    }
    for (const b of data) {
      expect(b.paidPaise).toBe(b.rentPaise + 5800 + b.depositPaise);
      if (b.status === 'cancelled') expect(b.refundedPaise).toBe(b.paidPaise);
      else expect(b.refundedPaise).toBeGreaterThanOrEqual(0);
      expect(b.lateFeePaise + b.damagePaise).toBeLessThanOrEqual(b.depositPaise);
    }
  });
  it('AC2 the same seed gives the same data', () => {
    expect(bookings(hubs, '2027-02-20', rentFor)).toEqual(data);
    expect(sosHistory(hubs, '2027-02-20')).toEqual(sosHistory(hubs, '2027-02-20'));
  });
  it('loads into the database, with the fixed demo records', async () => {
    for (const h of hubs) await prisma.$executeRaw`INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
      VALUES (${h.id},${h.id},'x',ST_MakePoint(${h.lng},${h.lat})::geography,'00:00','00:00',now()) ON CONFLICT DO NOTHING`;
    await loadSprint9(prisma);
    for (const f of FIXED_BOOKINGS) expect(await prisma.rentalBooking.findUnique({ where: { id: f.id } })).toMatchObject({ status: f.status, paidPaise: f.paid });
    const [{ n }] = await prisma.$queryRaw<{ n: bigint }[]>`SELECT count(*) n FROM rental_blocks WHERE booking_id IN ('RN-0101','RN-0108','RN-0112','RN-0115')`;
    expect(Number(n)).toBe(4);
  }, 60_000);
});
