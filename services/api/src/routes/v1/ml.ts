import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/rbac.js';
import { validateBody } from '../../middleware/validate.js';
import { runNightlyDetached } from '../../services/mlJobs.js';

// Admin-only internal trigger for the nightly ML job (dashboard "Run now", S3x-11).
export const mlRouter = Router();
mlRouter.use(requireAuth, requireRoles('admin'));

const runSchema = z.object({
  jobs: z.array(z.enum(['hotspots', 'demand'])).min(1).default(['hotspots', 'demand']),
});

mlRouter.post('/runs', validateBody(runSchema), (req, res) => {
  const { jobs } = req.body as z.infer<typeof runSchema>;
  runNightlyDetached(jobs);
  res.status(202).json({ status: 'started', jobs });
});
