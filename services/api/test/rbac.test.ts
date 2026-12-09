import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { requireAuth } from '../src/middleware/auth.js';
import { requireRoles, assertOrderAccess } from '../src/middleware/rbac.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { signAccess } from '../src/lib/jwt.js';
import type { AuthUser } from '../src/middleware/auth.js';

const token = (role: string, hubId: string | null = null) =>
  signAccess({ sub: `usr_${role}`, role, hub_id: hubId, is_pharmacist: false });

// Tiny app mounting a representative /ops route and an order-scoped route.
function makeApp() {
  const app = express();
  app.use(express.json());
  app.get('/ops/fleet', requireAuth, requireRoles('dispatcher', 'admin'), (_req, res) =>
    res.json({ ok: true }),
  );
  app.post('/orders/:id/accept', requireAuth, (req, res, next) => {
    try {
      // order belongs to hub_01, owned by usr_customer
      assertOrderAccess(req.user as AuthUser, { userId: 'usr_customer', hubId: 'hub_01' });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
  app.use(errorHandler);
  return app;
}

describe('S1-BE-04 RBAC', () => {
  const app = makeApp();

  it('customer token on an /ops route returns 403 (AC1)', async () => {
    const res = await request(app).get('/ops/fleet').set('Authorization', `Bearer ${token('customer')}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('dispatcher token on an /ops route passes', async () => {
    const res = await request(app).get('/ops/fleet').set('Authorization', `Bearer ${token('dispatcher')}`);
    expect(res.status).toBe(200);
  });

  it('hub staff of another hub gets 403 WRONG_HUB (AC2)', async () => {
    const res = await request(app)
      .post('/orders/ord_1/accept')
      .set('Authorization', `Bearer ${token('hub_staff', 'hub_02')}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('WRONG_HUB');
  });

  it('hub staff of the right hub passes', async () => {
    const res = await request(app)
      .post('/orders/ord_1/accept')
      .set('Authorization', `Bearer ${token('hub_staff', 'hub_01')}`);
    expect(res.status).toBe(200);
  });

  it('a different customer gets 403 NOT_YOUR_ORDER', async () => {
    const other = signAccess({ sub: 'usr_other', role: 'customer', hub_id: null, is_pharmacist: false });
    const res = await request(app).post('/orders/ord_1/accept').set('Authorization', `Bearer ${other}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('NOT_YOUR_ORDER');
  });
});
