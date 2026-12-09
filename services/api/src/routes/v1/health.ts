import { Router } from 'express';
import { getHealth } from '../../services/health.js';
import { redisOk } from '../../lib/redis.js';
import { prisma } from '../../lib/prisma.js';

export const healthRouter = Router();

// Liveness: the process is up (full report with versions/deps).
healthRouter.get('/health', async (_req, res, next) => {
  try {
    const report = await getHealth();
    res.status(report.status === 'ok' ? 200 : 503).json(report);
  } catch (err) {
    next(err);
  }
});

// Readiness: DB + Redis reachable. 200 ready / 503 not — for the deploy gate.
healthRouter.get('/ready', async (_req, res) => {
  const [db, redis] = await Promise.all([
    prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false),
    redisOk(),
  ]);
  const ready = db && redis;
  res.status(ready ? 200 : 503).json({ ready, db: db ? 'ok' : 'error', redis: redis ? 'ok' : 'error' });
});
