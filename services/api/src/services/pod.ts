// S8-ML-03 / S8-FE-04: delivery photos. The checks suggest a review; a person decides.
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { newId } from '../lib/ids.js';
import { mlFetch } from '../lib/mlClient.js';
import { assertOrderAccess } from '../middleware/rbac.js';
import type { AuthUser } from '../middleware/auth.js';
import { signedFile, storeFile, removeFile } from './rxStorage.js';

interface Check { code: string; passed: boolean | null; value: number | null; match_id?: string | null }
interface PodResult { result: string; reasons: string[]; checks: Check[]; phash: string; content: string }

export async function submitPhoto(user: AuthUser, orderId: string, file: Buffer, meta: { lat: number; lng: number; captured_at: string }) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  assertOrderAccess(user, order);
  if (!['arrived', 'delivered'].includes(order.status)) throw new AppError(409, 'INVALID_STATUS', 'Take the photo after handover');
  const [drop] = await prisma.$queryRaw<{ lat: number; lng: number }[]>`
    SELECT ST_Y(location::geometry) lat, ST_X(location::geometry) lng FROM drop_points WHERE id = ${order.dropPointId}`;
  const recent = await prisma.deliveryPhoto.findMany({
    where: { createdAt: { gte: new Date(Date.now() - 90 * 86400000) } }, select: { id: true, phash: true },
  });
  // The unblurred upload only ever lives in memory: if this call fails, nothing is stored.
  const out = await mlFetch<PodResult>('/ml/v1/pod/check', {
    method: 'POST',
    body: JSON.stringify({
      content: file.toString('base64'), recent, gps: { lat: meta.lat, lng: meta.lng }, drop,
      captured_at: meta.captured_at, arrived_at: (order.arrivedAt ?? order.deliveredAt ?? new Date()).toISOString(),
    }),
  }, 30000);
  const id = newId('pod');
  const blurred = Buffer.from(out.content, 'base64');
  await storeFile(id, { buffer: blurred, mimetype: 'image/jpeg' } as Express.Multer.File);
  try {
    await prisma.$transaction([
      prisma.upload.create({ data: { id, userId: user.id, kind: 'pod', storageKey: 'delivery-photos/' + id, mime: 'image/jpeg', sizeBytes: blurred.length } }),
      prisma.deliveryPhoto.create({ data: { id, orderId, uploadedBy: user.id, phash: out.phash, lat: meta.lat, lng: meta.lng,
        capturedAt: new Date(meta.captured_at), result: out.result, reasons: out.reasons, checks: out.checks as object[] } }),
    ]);
  } catch (err) {
    await removeFile(id);
    throw err;
  }
  return { id, order_id: orderId, result: out.result, reasons: out.reasons };
}

const view = (p: { id: string; orderId: string; result: string; reasons: string[]; decision: string | null; createdAt: Date }) => ({
  id: p.id, order_id: p.orderId, result: p.result, reasons: p.reasons, decision: p.decision, created_at: p.createdAt.toISOString(),
});

/** Who delivered it and where: the rider or drone on the order, and the drop point. */
async function context(orderId: string) {
  const [order, assignment, flight] = await Promise.all([
    prisma.order.findUnique({ where: { id: orderId }, select: { dropPoint: { select: { name: true } } } }),
    prisma.riderAssignment.findFirst({ where: { orderId } }),
    prisma.flight.findFirst({ where: { orderId }, include: { drone: { select: { name: true } } } }),
  ]);
  const rider = assignment ? await prisma.rider.findUnique({ where: { id: assignment.riderId } }) : null;
  const courier = rider ? `${rider.name} (${rider.vehicle})` : flight ? `${flight.drone.name} (drone)` : 'Hub staff';
  return { courier, place: order?.dropPoint.name ?? '' };
}

export async function listPhotos(result?: string) {
  const [items, waiting] = await Promise.all([
    prisma.deliveryPhoto.findMany({ where: result ? { result } : {}, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.deliveryPhoto.count({ where: { result: 'REVIEW', decision: null } }),
  ]);
  return { items: await Promise.all(items.map(async (p) => ({ ...view(p), ...(await context(p.orderId)) }))), waiting_review: waiting };
}

export async function photoDetail(id: string) {
  const photo = await prisma.deliveryPhoto.findUnique({ where: { id } });
  if (!photo) throw new AppError(404, 'PHOTO_NOT_FOUND', 'Photo not found');
  const checks = photo.checks as unknown as Check[];
  const matchId = checks.find((c) => c.code === 'REUSED_PHOTO')?.match_id;
  const match = matchId ? await prisma.deliveryPhoto.findUnique({ where: { id: matchId } }) : null;
  return {
    ...view(photo),
    ...(await context(photo.orderId)),
    checks,
    url: await signedFile(photo.id),
    captured_at: photo.capturedAt.toISOString(),
    earlier: match ? { ...view(match), url: await signedFile(match.id) } : null,
  };
}

export async function decidePhoto(id: string, decision: 'looks_fine' | 'ask_rider', userId: string) {
  const changed = await prisma.$transaction(async (tx) => {
    const done = await tx.deliveryPhoto.updateMany({ where: { id }, data: { decision, decidedBy: userId, decidedAt: new Date() } });
    if (done.count) {
      await tx.auditLog.create({ data: { action: 'photo_review', actorUserId: userId, entity: 'delivery_photo', entityId: id, payload: { decision } } });
    }
    return done.count;
  });
  if (!changed) throw new AppError(404, 'PHOTO_NOT_FOUND', 'Photo not found');
  return photoDetail(id);
}
