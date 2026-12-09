import { Router } from 'express';
import { getHealth } from '../../services/health.js';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res, next) => {
  try {
    const report = await getHealth();
    res.status(report.status === 'ok' ? 200 : 503).json(report);
  } catch (err) {
    next(err);
  }
});
