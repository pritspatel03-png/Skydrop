import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';

const app = createApp();
const auth = `Bearer ${signAccess({ sub: 'usr_c', role: 'customer', hub_id: null, is_pharmacist: false })}`;

const dp = (id: string, name: string, lat: number, lng: number, locker = false, slots = 0) => prisma.$executeRawUnsafe(
  `INSERT INTO drop_points (id,name,type,location,"hubId","hasLocker","lockerSlots",serviceable,"openingHours","isActive","updatedAt")
   VALUES ($1,$2,'society_gate',ST_GeogFromText($3),'hub_dpt',$4,$5,true,'07:00-22:00',true,now())`,
  id, name, `SRID=4326;POINT(${lng} ${lat})`, locker, slots,
);

beforeAll(async () => {
  await prisma.$executeRawUnsafe(
    `INSERT INTO hubs (id,name,address,location,"openingTime","closingTime","updatedAt")
     VALUES ('hub_dpt','Test Hub','addr',ST_GeogFromText('SRID=4326;POINT(72.56 23.0375)'),'08:00','22:00',now())`,
  );
  await dp('dp_t1', 'Nearest Gate', 23.0341, 72.5862, true, 4);
  await dp('dp_t2', 'Navrangpura Gate', 23.0375, 72.56);
  await dp('dp_t3', 'Satellite Gate', 23.03, 72.512);
  await dp('dp_t4', 'Asarwa Gate', 23.054, 72.605);
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DELETE FROM drop_points WHERE "hubId"='hub_dpt'`);
  await prisma.$executeRawUnsafe(`DELETE FROM hubs WHERE id='hub_dpt'`);
  await prisma.$disconnect();
});

describe('S1-BE-05 drop points', () => {
  it('returns 3 nearest sorted, with all fields (AC1)', async () => {
    const res = await request(app).get('/api/v1/drop-points/nearby?lat=23.0338&lng=72.5850&limit=3').set('Authorization', auth);
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(3);
    const first = res.body.items[0];
    expect(first.id).toBe('dp_t1');
    expect(first).toMatchObject({
      name: expect.any(String), type: 'society_gate',
      hub_id: 'hub_dpt', serviceable: true, unserviceable_reason: null, opening_hours: '07:00-22:00',
    });
    expect(first.location).toMatchObject({ lat: expect.any(Number), lng: expect.any(Number) });
    expect(first.walking_distance_m).toBeGreaterThanOrEqual(0);
    expect(first.locker).toMatchObject({ has_locker: true, slots_free: 4 });
    // sorted ascending by distance
    const ds = res.body.items.map((i: { walking_distance_m: number }) => i.walking_distance_m);
    expect(ds).toEqual([...ds].sort((a, b) => a - b));
  });

  it('a point in Gandhinagar returns 422 OUTSIDE_SERVICE_AREA (AC2)', async () => {
    const res = await request(app).get('/api/v1/drop-points/nearby?lat=23.2156&lng=72.6369').set('Authorization', auth);
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('OUTSIDE_SERVICE_AREA');
  });

  it('missing coordinates returns 400 INVALID_COORDINATES', async () => {
    const res = await request(app).get('/api/v1/drop-points/nearby?lat=23.0').set('Authorization', auth);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_COORDINATES');
  });

  it('GET /drop-points/:id returns one, 404 for unknown', async () => {
    const ok = await request(app).get('/api/v1/drop-points/dp_t2').set('Authorization', auth);
    expect(ok.status).toBe(200);
    expect(ok.body.id).toBe('dp_t2');
    expect(ok.body).not.toHaveProperty('walking_distance_m');
    const missing = await request(app).get('/api/v1/drop-points/dp_nope').set('Authorization', auth);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('DROP_POINT_NOT_FOUND');
  });

  it('requires auth', async () => {
    const res = await request(app).get('/api/v1/drop-points/nearby?lat=23.0338&lng=72.585');
    expect(res.status).toBe(401);
  });
});
