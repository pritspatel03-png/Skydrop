// Sprint 9 endpoints: SOS, hospitals, Rent and the activity list. Auth and role are set per route.
import { Router, type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import multer from 'multer';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { requireHubStaff, requireRoles } from '../../middleware/rbac.js';
import { verifyAccess } from '../../lib/jwt.js';
import { AppError } from '../../lib/errors.js';
import { rateLimit } from '../../lib/ratelimit.js';
import { registerToken, removeToken } from '../../services/push.js';
import * as sos from '../../services/sos.js';
import * as rent from '../../services/rent.js';
import { activity } from '../../services/activity.js';

export const s9Router = Router();
// The database cannot store a NUL character: refuse it here instead of failing later.
s9Router.use((req, _res, next) => next(/\\u0000|%00/.test(JSON.stringify(req.body ?? {}) + req.originalUrl)
  ? new AppError(400, 'VALIDATION_ERROR', 'Invalid characters') : undefined));
const hub = [requireAuth, requireHubStaff];
const ops = [requireAuth, requireRoles('dispatcher', 'admin')];
const admin = [requireAuth, requireRoles('admin')];

type Fn = (req: Request, res: Response) => Promise<unknown>;
const handle = (fn: Fn, status = 200) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const out = await fn(req, res);
    res.status(res.statusCode === 200 ? status : res.statusCode).json(out ?? { ok: true });
  } catch (err) { next(err); }
};

/** Signed in when a valid bearer is present; signed out is fine too. */
const optionalAuth: RequestHandler = (req, _res, next) => {
  const header = req.header('authorization');
  if (header?.startsWith('Bearer ')) {
    try {
      const c = verifyAccess(header.slice(7));
      req.user = { id: c.sub, role: c.role, hubId: c.hub_id, isPharmacist: c.is_pharmacist };
    } catch { /* an expired session must never stop an SOS */ }
  }
  next();
};

const short = (n: number) => z.string().trim().max(n);
const place = z.object({
  lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180).optional(), lon: z.number().min(-180).max(180).optional(),
  accuracy_m: z.number().int().min(0).max(100_000).optional(), label: short(120).optional(),
}).transform((p) => ({ lat: p.lat, lng: (p.lng ?? p.lon)!, accuracy_m: p.accuracy_m, label: p.label }))
  .refine((p) => p.lng !== undefined, { message: 'lng is required' });
const idem = (req: Request) => {
  const key = req.header('idempotency-key');
  if (!key || !/^[\w-]{8,64}$/.test(key)) throw new AppError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'Send an Idempotency-Key');
  return key;
};

/** Whatever way it was typed: an SOS is not refused over a missing country code. */
function sosPhone(raw: string) {
  const typed = raw.replace(/[\s().-]/g, '');
  const found = [parsePhoneNumberFromString(typed, 'IN'), parsePhoneNumberFromString(typed, 'CA')].find((p) => p?.isValid());
  if (!found || !['91', '1'].includes(found.countryCallingCode)) throw new AppError(422, 'INVALID_PHONE', 'Check the phone number');
  return found.number;
}

// ---- SOS, public -----------------------------------------------------------------
s9Router.get('/sos/config', handle(() => sos.sosConfig()));
s9Router.post('/sos/requests', optionalAuth, handle(async (req, res) => {
  const body = z.object({
    item_id: short(40), call_choice: z.enum(['called', 'someone_calling', 'cannot_call']).optional(),
    place, landmark: short(120).optional(), phone: short(20).optional(),
  }).parse(req.body);
  // An expired sign-in with no phone: say so, so the app refreshes and sends again.
  if (!req.user && !body.phone && req.header('authorization')) throw new AppError(401, 'UNAUTHENTICATED', 'Sign in again');
  if (body.phone) body.phone = sosPhone(body.phone);
  const { request, created, readOnly } = await sos.createRequest(body as sos.CreateInput, idem(req), req.user?.id ?? null);
  res.status(created ? 201 : 200);
  return { ...await sos.view(request, 'public'), access_token: sos.accessToken(request.id, readOnly) };
}));

/** Only the person who asked: their token, or their own signed-in account. */
async function mine(req: Request, write = false) {
  const r = await sos.getRequest(req.params.id);
  if (sos.validToken(r.id, req.header('x-sos-token'), write) || (req.user && r.userId === req.user.id)) return r;
  throw new AppError(404, 'SOS_NOT_FOUND', 'Request not found');
}
s9Router.get('/sos/requests/:id', optionalAuth, handle(async (req) => sos.view(await mine(req), 'public')));
s9Router.patch('/sos/requests/:id/place', optionalAuth, handle(async (req) => {
  const body = z.object({ place, landmark: short(120).optional() }).parse(req.body);
  const r = await mine(req, true);
  await sos.patchPlace(r.id, body.place as sos.CreateInput['place'], body.landmark);
  return sos.view(await sos.getRequest(r.id), 'public');
}));
s9Router.post('/sos/requests/:id/cancel', optionalAuth, handle(async (req) => {
  const r = await mine(req, true);
  await sos.cancelRequest(r.id);
  return sos.view(await sos.getRequest(r.id), 'public');
}));

// ---- SOS, hub --------------------------------------------------------------------
s9Router.post('/hub/sos/duty', ...hub, handle(async (req) => {
  const { on } = z.object({ on: z.boolean() }).parse(req.body);
  if (req.user!.hubId) await sos.setDuty(req.user!.hubId, on);
}));
s9Router.post('/hub/sos/kits/:id/checked', ...hub, handle((req) => sos.restockKit(req.params.id, req.user!)));
s9Router.get('/hub/sos', ...hub, handle((req) => sos.hubRequests(req.user!)));
const hubSos = (path: string, fn: (req: Request) => Promise<unknown>) =>
  s9Router.post(`/hub/sos/:id/${path}`, ...hub, handle(async (req) => {
    const out = await fn(req);
    return out ?? sos.view(await sos.getRequest(req.params.id), 'hub');
  }));
hubSos('acknowledge', (r) => sos.acknowledge(r.params.id, r.user!));
hubSos('hand-over', (r) => sos.handOver(r.params.id, r.user!, z.object({ to_staff_id: short(40) }).parse(r.body).to_staff_id));
hubSos('packed', (r) => sos.packed(r.params.id, r.user!, z.object({ kit_id: short(40).optional() }).parse(r.body).kit_id));
hubSos('in-hand', (r) => sos.inHand(r.params.id, r.user!));
hubSos('close', (r) => sos.close(r.params.id, r.user!));
hubSos('cannot-deliver', (r) => sos.cannotDeliver(r.params.id, r.user!, z.object({ reason: short(60).min(1) }).parse(r.body).reason));
hubSos('link', (r) => sos.linkRequests(r.params.id, z.object({ other_id: short(20) }).parse(r.body).other_id, r.user!));
hubSos('call', (r) => sos.callNumber(r.params.id, r.user!));
const handoverBody = z.object({ end: z.enum(['from', 'to']), name: short(60).min(1), temperature_c: z.number().min(-40).max(60).optional() });
hubSos('handover', (r) => sos.handover(r.user!.id, r.params.id, handoverBody.parse(r.body) as never, r.user!));

// ---- SOS, supervisor -------------------------------------------------------------
s9Router.get('/ops/sos', ...ops, handle((req) => sos.opsRequests(req.query.status === 'all' ? 'all' : 'open')));
s9Router.get('/ops/sos/reserve', ...ops, handle(() => sos.reserve()));
s9Router.post('/ops/sos/:id/call', ...ops, handle((req) => sos.callNumber(req.params.id, req.user!)));
s9Router.post('/ops/sos/:id/send-rider', ...ops, handle((req) => sos.sendRider(req.params.id, req.user!.id)));
s9Router.post('/ops/sos/:id/cannot-deliver', ...ops, handle((req) =>
  sos.cannotDeliver(req.params.id, req.user!, z.object({ reason: short(60).min(1) }).parse(req.body).reason)));

// ---- hospitals -------------------------------------------------------------------
s9Router.get('/org/me', requireAuth, handle((req) => sos.orgMe(req.user!.id)));
s9Router.post('/org/sos/requests', requireAuth, handle(async (req, res) => {
  const body = z.object({
    from_site_id: short(40), to_site_id: short(40), item_id: short(40), qty: z.number().int().min(1).max(20),
    cold_box: z.boolean(), receiver_name: short(60).min(1), reference: short(30).min(1),
  }).parse(req.body);
  const { request, created } = await sos.createOrgRequest(req.user!.id, body as sos.OrgCreateInput, idem(req));
  res.status(created ? 201 : 200);
  return sos.view(request, 'public');
}));
s9Router.get('/org/sos/requests/:id', requireAuth, handle(async (req) => sos.view(await sos.orgRequest(req.user!.id, req.params.id), 'public')));
s9Router.post('/org/sos/requests/:id/handover', requireAuth, handle(async (req) => {
  await sos.handover(req.user!.id, req.params.id, handoverBody.parse(req.body) as never);
  return sos.view(await sos.getRequest(req.params.id), 'public');
}));
s9Router.delete('/org/:orgId/members/:userId', ...admin, handle((req) => sos.removeMember(req.params.orgId, req.params.userId, req.user!.id)));
s9Router.get('/ops/orgs', ...ops, handle(() => sos.listOrgs()));
s9Router.post('/ops/orgs/:id/verify', ...admin, handle((req) => {
  const body = z.object({
    status: z.enum(['verified', 'suspended']).default('verified'),
    checklist: z.object({ registration: z.boolean(), callback: z.boolean(), agreement: z.boolean(), clinician: z.boolean() }).partial().optional(),
  }).parse(req.body);
  return sos.setOrgStatus(req.params.id, req.user!.id, body.status, body.checklist);
}));

// ---- rent, customer ---------------------------------------------------------------
const date = z.string().date().refine((d) => d >= '2020-01-01' && d < '2100-01-01', 'Choose a realistic date');
s9Router.get('/rent/items', handle((req) => rent.listItems(
  short(40).optional().parse(req.query.category), short(60).optional().parse(req.query.query))));
s9Router.get('/rent/items/:id', handle((req) => rent.getItem(req.params.id)));
s9Router.get('/rent/items/:id/availability', handle((req) => {
  const q = z.object({ from: date, to: date }).refine((x) => x.from <= x.to, 'From must be before to').parse(req.query);
  return rent.availability(req.params.id, q.from, q.to);
}));
s9Router.post('/rent/quote', handle((req) => {
  const body = z.object({ item_id: short(40), from: date, to: date }).parse(req.body);
  return rent.quote(body.item_id, body.from, body.to);
}));
const booking = async (req: Request) => rent.getBooking(req.user!.id, req.params.id);
s9Router.get('/rent/bookings', requireAuth, handle((req) => rent.myBookings(req.user!.id)));
s9Router.post('/rent/bookings', requireAuth, handle(async (req) => {
  await rateLimit(`rent:book:${req.user!.id}`, 20, 60);
  const body = z.object({ item_id: short(40), from: date, to: date, address_id: short(40).optional() }).parse(req.body);
  return rent.view(await rent.book(req.user!.id, body as rent.BookInput));
}, 201));
s9Router.get('/rent/bookings/:id', requireAuth, handle(booking));
const method = z.enum(['card', 'demo']).default('demo');
s9Router.post('/rent/bookings/:id/pay', requireAuth, handle((req) =>
  rent.pay(req.user!.id, req.params.id, method.parse(req.body.method))));
s9Router.post('/rent/bookings/:id/extend', requireAuth, handle((req) => {
  const body = z.object({ to: date, method }).parse(req.body);
  return rent.extend(req.user!.id, req.params.id, body.to, body.method);
}));
s9Router.post('/rent/bookings/:id/extend-quote', requireAuth, handle((req) =>
  rent.extendQuote(req.user!.id, req.params.id, date.parse(req.body.to))));
s9Router.post('/rent/bookings/:id/cancel', requireAuth, handle(async (req) => {
  await rent.cancel(req.user!.id, req.params.id);
  return booking(req);
}));
s9Router.post('/rent/bookings/:id/return', requireAuth, handle(async (req) => {
  const iso = z.string().datetime({ offset: true });
  const { slot } = z.object({ slot: z.object({ from: iso, to: iso }) }).parse(req.body);
  await rent.bookReturn(req.user!.id, req.params.id, slot as { from: string; to: string });
  return booking(req);
}));
s9Router.post('/rent/bookings/:id/return/cancel', requireAuth, handle(async (req) => {
  await rent.cancelReturn(req.user!.id, req.params.id);
  return booking(req);
}));
s9Router.post('/rent/bookings/:id/damage-reply', requireAuth, handle(async (req) => {
  const body = z.object({ agree: z.boolean(), message: short(500).optional() }).parse(req.body);
  await rent.damageReply(req.user!.id, req.params.id, body as { agree: boolean; message?: string });
  return booking(req);
}));

// ---- rent, hub and rider ------------------------------------------------------------
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single('file');
s9Router.get('/hub/rentals', ...hub, handle((req) => rent.hubRentals(req.user!)));
s9Router.post('/hub/rentals/:id/photos', ...hub,
  (req, res, next) => upload(req, res, (err) => next(err ? new AppError(413, 'FILE_TOO_LARGE', 'Photo too large') : undefined)),
  handle(async (req) => {
    const stage = z.enum(['out', 'pickup', 'in']).parse(req.body.stage);
    const bytes = req.file?.buffer;
    if (!bytes || !['ffd8ff', '89504e'].includes(bytes.subarray(0, 3).toString('hex'))) {
      throw new AppError(415, 'UNSUPPORTED_TYPE', 'Choose a JPEG or PNG photo');
    }
    await rateLimit(`rent:photo:${req.user!.id}`, 30, 60);
    return rent.addPhoto(req.user!, req.params.id, stage, bytes);
  }, 201));
const parts = z.array(short(60)).max(30);
const tagged = z.object({ tag: short(20), parts });
s9Router.post('/hub/rentals/:id/check-out', ...hub, handle((req) =>
  rent.checkOut(req.user!, req.params.id, tagged.parse(req.body) as { tag: string; parts: string[] })));
s9Router.post('/hub/rentals/:id/dispatch', ...hub, handle((req) => rent.sendOut(req.user!, req.params.id)));
s9Router.post('/hub/rentals/:id/delivered', ...hub, handle((req) =>
  rent.delivered(req.user!, req.params.id, z.object({ ok: z.boolean().default(true) }).parse(req.body).ok)));
s9Router.post('/rider/rentals/:id/pickup', ...hub, handle((req) => rent.pickup(req.user!, req.params.id,
  tagged.extend({ photo_id: short(40).optional(), code: short(8) }).parse(req.body) as { tag: string; parts: string[]; code: string })));
s9Router.post('/rider/rentals/:id/absent', ...hub, handle((req) => rent.customerAbsent(req.user!, req.params.id)));
s9Router.post('/hub/rentals/:id/inspect', ...hub, handle((req) => rent.inspect(req.user!, req.params.id, z.object({
  result: z.enum(['fine', 'dirty', 'missing', 'damaged']), parts, photo_ids: z.array(short(40)).max(10).optional(),
  note: short(500).optional(), suggested_amount: z.number().int().min(0).optional(),
}).parse(req.body) as Parameters<typeof rent.inspect>[2])));
s9Router.post('/hub/assets/:tag/cleaned', ...hub, handle((req) => rent.cleaned(req.user!, req.params.tag)));
s9Router.post('/hub/assets/:tag/safety-check', ...hub, handle((req) => rent.safetyCheck(req.user!, req.params.tag)));
s9Router.post('/hub/assets/:tag/repair', ...hub, handle((req) =>
  rent.repair(req.user!, req.params.tag, z.object({ until: date }).parse(req.body).until)));

// ---- rent, ops ------------------------------------------------------------------------
s9Router.get('/ops/rentals', ...ops, handle((req) => {
  const q = z.object({ from: date, to: date }).parse(req.query);
  return rent.board(q.from, q.to);
}));
s9Router.post('/ops/rentals/:id/damage-decision', ...ops, handle((req) => rent.decide(req.user!.id, req.params.id, z.object({
  decision: z.enum(['normal_wear', 'repair', 'missing_part', 'replace']), amount: z.number().int().optional(),
  reason: short(500).optional(), current_value: z.number().int().min(0).optional(),
}).parse(req.body) as rent.Decision)));
s9Router.post('/ops/rentals/:id/move', ...ops, handle((req) =>
  rent.moveUnit(req.user!.id, req.params.id, z.object({ tag: short(20) }).parse(req.body).tag)));
s9Router.post('/ops/rentals/:id/cancel', ...ops, handle((req) => rent.cancel(req.user!.id, req.params.id, true)));
s9Router.post('/ops/rentals/:id/pause-fees', ...ops, handle((req) =>
  rent.pauseFees(req.user!.id, req.params.id, z.object({ paused: z.boolean() }).parse(req.body).paused)));

// ---- notifications ----------------------------------------------------------------------
const device = z.object({ token: z.string().regex(/^Expo(nent)?PushToken\[[\w-]{1,100}\]$/), app: z.enum(['customer', 'hub']) });
s9Router.post('/me/push-token', requireAuth, handle(async (req) => {
  const { token, app } = device.parse(req.body);
  if (app === 'hub' && !['hub_staff', 'admin'].includes(req.user!.role)) throw new AppError(403, 'FORBIDDEN', 'For hub staff only');
  await registerToken(req.user!.id, app, token);
}));
s9Router.delete('/me/push-token', requireAuth, handle((req) => removeToken(req.user!.id, device.shape.token.parse(req.body.token))));

// ---- activity ---------------------------------------------------------------------------
s9Router.get('/me/activity', requireAuth, handle((req) => activity(req.user!.id, z.object({
  kind: z.enum(['order', 'rental', 'sos']).optional(), limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: short(80).refine((c) => !Number.isNaN(Date.parse(c.split('|')[0])), 'Bad cursor').optional(),
}).parse(req.query))));
