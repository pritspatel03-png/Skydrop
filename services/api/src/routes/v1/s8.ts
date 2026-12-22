// Sprint 8 endpoints. Auth and role are set per route.
import { Router, type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { requireHubStaff, requireRoles } from '../../middleware/rbac.js';
import { AppError } from '../../lib/errors.js';
import { rateLimit } from '../../lib/ratelimit.js';
import { compare, comparisonSummary, getAssumptions, putAssumptions } from '../../services/compare.js';
import { hubPlan } from '../../services/hubPlan.js';
import { refillInput, refillSettings, refillSuggestions, saveRefillSettings } from '../../services/refill.js';
import { decidePhoto, listPhotos, photoDetail, submitPhoto } from '../../services/pod.js';
import { BOXES, coldBox, confirmColdBox } from '../../services/coldChain.js';

export const s8Router = Router();
const ops = [requireAuth, requireRoles('dispatcher', 'admin')];
const hub = [requireAuth, requireHubStaff];

/** Per-user cap on the routes that call ORS or the ML service. */
const limited = (name: string, limit: number, fn: (req: Request) => Promise<unknown>) =>
  async (req: Request) => {
    await rateLimit(`s8:${name}:${req.user!.id}`, limit, 60);
    return fn(req);
  };

const handle = (fn: (req: Request) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try { res.json(await fn(req)); } catch (err) { next(err); }
  };

s8Router.post('/compare/drone-vs-bike', ...ops, handle(limited('compare', 60, (req) => compare(z.object({
  hub_id: z.string().min(1), drop_point_id: z.string().min(1),
  hour: z.number().int().min(0).max(23), payload_g: z.number().int().min(0).default(500),
}).parse(req.body)))));
s8Router.get('/insights/comparison-summary', ...ops, handle((req) => comparisonSummary(z.object({
  from: z.string().date(), to: z.string().date(), hub_id: z.string().optional(),
}).parse(req.query))));
s8Router.get('/ops/settings/cost-assumptions', ...ops, handle(() => getAssumptions()));
s8Router.put('/ops/settings/cost-assumptions', requireAuth, requireRoles('admin'),
  handle((req) => putAssumptions(req.body, req.user!.id)));

s8Router.post('/insights/hub-plan', ...ops, handle(limited('hub-plan', 10, (req) => hubPlan(z.object({
  k: z.number(), range_km: z.number().default(5), exclude_yellow: z.boolean().default(true),
  keep_existing_hubs: z.boolean().default(true),
}).parse(req.body)))));

s8Router.get('/me/refill-settings', requireAuth, handle((req) => refillSettings(req.user!.id)));
s8Router.put('/me/refill-settings', requireAuth, handle((req) => saveRefillSettings(req.user!.id, refillInput.parse(req.body))));
s8Router.get('/me/refill-suggestions', requireAuth, handle((req) => refillSuggestions(req.user!.id)));

const photo = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single('file');
s8Router.post('/hub/orders/:id/photo', ...hub,
  (req, res, next) => photo(req, res, (err) => next(err ? new AppError(413, 'FILE_TOO_LARGE', 'Photo too large') : undefined)),
  handle(limited('photo', 20, async (req) => {
    const meta = z.object({
      lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180),
      captured_at: z.string().datetime({ offset: true }),
    }).parse(req.body);
    const bytes = req.file?.buffer;
    if (!bytes || !['ffd8ff', '89504e'].includes(bytes.subarray(0, 3).toString('hex'))) {
      throw new AppError(415, 'UNSUPPORTED_TYPE', 'Choose a JPEG or PNG photo');
    }
    return submitPhoto(req.user!, req.params.id, bytes, meta);
  })));
s8Router.get('/ops/delivery-photos', ...ops, handle((req) => listPhotos(z.enum(['OK', 'REVIEW']).optional().parse(req.query.result))));
s8Router.get('/ops/delivery-photos/:id', ...ops, handle((req) => photoDetail(req.params.id)));
s8Router.post('/ops/delivery-photos/:id/decision', ...ops, handle((req) => decidePhoto(
  req.params.id, z.object({ decision: z.enum(['looks_fine', 'ask_rider']) }).parse(req.body).decision, req.user!.id)));

s8Router.get('/hub/orders/:id/coldbox', ...hub, handle((req) => coldBox(req.user!, req.params.id)));
s8Router.post('/hub/orders/:id/coldbox', ...hub, handle((req) => {
  const body = z.object({ box: z.enum(BOXES), ice_packs: z.number().int().min(0).max(8) }).parse(req.body);
  return confirmColdBox(req.user!, req.params.id, body.box, body.ice_packs);
}));
