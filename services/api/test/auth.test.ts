import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { redis } from '../src/lib/redis.js';

const app = createApp();
const P = {
  happy: '+919999900001',
  wrong: '+919999900002',
  reuse: '+919999900003',
  limit: '+919999900004',
  role: '+919999900005',
  expired: '+919999900006',
};

const reqOtp = (phone: string, appKind = 'customer') =>
  request(app).post('/api/v1/auth/otp/request').send({ phone, app: appKind });
const verify = (request_id: string, phone: string, otp: string) =>
  request(app).post('/api/v1/auth/otp/verify').send({ request_id, phone, otp });

beforeEach(async () => {
  await redis.flushdb(); // reset rate-limit counters between tests
});

afterAll(async () => {
  await redis.quit();
  await prisma.$disconnect();
});

describe('S1-BE-03 phone OTP auth', () => {
  it('logs in with the console/test OTP; is_new true then false (AC1); no dev_otp (AC6)', async () => {
    const r = await reqOtp(P.happy);
    expect(r.status).toBe(200);
    expect(r.body.request_id).toMatch(/^otp_/);
    expect(r.body.dev_otp).toBeUndefined();

    const v = await verify(r.body.request_id, P.happy, '123456');
    expect(v.status).toBe(200);
    expect(v.body.user.is_new).toBe(true);
    expect(v.body.access_token).toBeTruthy();
    expect(v.body.token_type).toBe('Bearer');

    const r2 = await reqOtp(P.happy);
    const v2 = await verify(r2.body.request_id, P.happy, '123456');
    expect(v2.body.user.is_new).toBe(false);
  });

  it('stores only hashed OTPs and refresh tokens (AC7)', async () => {
    const r = await reqOtp(P.happy);
    const v = await verify(r.body.request_id, P.happy, '123456');
    const otp = await prisma.otpRequest.findUnique({ where: { id: r.body.request_id } });
    expect(otp?.otpHash).toMatch(/^[a-f0-9]{64}$/);
    expect(otp?.otpHash).not.toBe('123456');
    const rt = await prisma.refreshToken.findFirst({
      where: { userId: v.body.user.id }, orderBy: { lastUsedAt: 'desc' },
    });
    expect(rt?.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(rt?.tokenHash).not.toBe(v.body.refresh_token);
  });

  it('5 wrong OTPs -> 423 and the request is dead afterwards (AC2)', async () => {
    const r = await reqOtp(P.wrong);
    for (let i = 1; i <= 4; i++) {
      const v = await verify(r.body.request_id, P.wrong, '000000');
      expect(v.status).toBe(401);
      expect(v.body.error.code).toBe('INVALID_OTP');
      expect(v.body.error.details.attempts_left).toBe(5 - i);
    }
    const fifth = await verify(r.body.request_id, P.wrong, '000000');
    expect(fifth.status).toBe(423);
    expect(fifth.body.error.code).toBe('TOO_MANY_ATTEMPTS');
    // Correct code no longer works.
    const after = await verify(r.body.request_id, P.wrong, '123456');
    expect(after.status).toBe(423);
  });

  it('expired OTP returns 410 (AC2)', async () => {
    const r = await reqOtp(P.expired);
    await prisma.otpRequest.update({
      where: { id: r.body.request_id }, data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const v = await verify(r.body.request_id, P.expired, '123456');
    expect(v.status).toBe(410);
    expect(v.body.error.code).toBe('OTP_EXPIRED');
  });

  it('refresh rotates; reusing the old token returns 401 REFRESH_REUSED and kills the family (AC3)', async () => {
    const r = await reqOtp(P.reuse);
    const v = await verify(r.body.request_id, P.reuse, '123456');
    const r0 = v.body.refresh_token;

    const first = await request(app).post('/api/v1/auth/refresh').send({ refresh_token: r0 });
    expect(first.status).toBe(200);
    const r1 = first.body.refresh_token;
    expect(r1).not.toBe(r0);

    const reuse = await request(app).post('/api/v1/auth/refresh').send({ refresh_token: r0 });
    expect(reuse.status).toBe(401);
    expect(reuse.body.error.code).toBe('REFRESH_REUSED');

    // The rotated-to token is now revoked too (whole family).
    const dead = await request(app).post('/api/v1/auth/refresh').send({ refresh_token: r1 });
    expect(dead.status).toBe(401);
  });

  it('4th OTP request in the window returns 429 with retry_after_s (AC4)', async () => {
    await reqOtp(P.limit);
    await reqOtp(P.limit);
    await reqOtp(P.limit);
    const fourth = await reqOtp(P.limit);
    expect(fourth.status).toBe(429);
    expect(fourth.body.error.code).toBe('TOO_MANY_REQUESTS');
    expect(fourth.body.error.details.retry_after_s).toBeGreaterThan(0);
  });

  it('a customer phone using app=hub returns 403 ROLE_NOT_ALLOWED (AC5)', async () => {
    const r = await reqOtp(P.role);
    await verify(r.body.request_id, P.role, '123456'); // creates a customer
    const hub = await reqOtp(P.role, 'hub');
    expect(hub.status).toBe(403);
    expect(hub.body.error.code).toBe('ROLE_NOT_ALLOWED');
  });

  it('rejects a malformed phone with 422 INVALID_PHONE', async () => {
    const r = await reqOtp('+1202555');
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('INVALID_PHONE');
  });

  it('GET /me requires a token and returns the profile', async () => {
    const r = await reqOtp(P.happy);
    const v = await verify(r.body.request_id, P.happy, '123456');
    const noAuth = await request(app).get('/api/v1/me');
    expect(noAuth.status).toBe(401);
    const me = await request(app).get('/api/v1/me').set('Authorization', `Bearer ${v.body.access_token}`);
    expect(me.status).toBe(200);
    expect(me.body.phone).toBe(P.happy);
  });
});

describe('security: atomic token and code handling', () => {
  it('two parallel refreshes with one token: only one succeeds, the other is a reuse', async () => {
    const phone = P.happy;
    const r = await reqOtp(phone);
    const v = await verify(r.body.request_id, phone, '123456');
    const go = () => request(app).post('/api/v1/auth/refresh').send({ refresh_token: v.body.refresh_token });
    const results = await Promise.all([go(), go(), go()]);
    expect(results.filter((x) => x.status === 200)).toHaveLength(1);
    for (const x of results.filter((y) => y.status !== 200)) {
      expect(x.status).toBe(401);
      expect(x.body.error.code).toBe('REFRESH_REUSED');
    }
  });

  it('parallel wrong codes all count: attempts go up by exactly the number of guesses', async () => {
    const phone = P.expired;
    const r = await reqOtp(phone);
    await Promise.all([1, 2, 3].map((n) => verify(r.body.request_id, phone, `00000${n}`)));
    const row = await prisma.otpRequest.findUnique({ where: { id: r.body.request_id } });
    expect(row?.attempts).toBe(3);
  });
});
