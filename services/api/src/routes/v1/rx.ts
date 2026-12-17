import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import type { Prisma, PrescriptionStatus } from '@prisma/client';
import { requireAuth, type AuthUser } from '../../middleware/auth.js';
import { prisma } from '../../lib/prisma.js';
import { newId } from '../../lib/ids.js';
import { publish } from '../../lib/events.js';
import { mlFetch } from '../../lib/mlClient.js';
import { AppError } from '../../lib/errors.js';
import { storeFile, signedFile, removeFile } from '../../services/rxStorage.js';

export const rxRouter = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5242880, files: 1, fields: 2 },
}).single('file');
const forbidden = () => new AppError(403, 'FORBIDDEN', 'Prescription access denied');
const fileKind = (hub: string) => 'prescription:' + hub;

async function parse(id: string, hub: string, file: Express.Multer.File) {
  let result: Prisma.InputJsonObject;
  try {
    result = await mlFetch<Prisma.InputJsonObject>(
      '/ml/v1/prescriptions/parse',
      {
        method: 'POST',
        body: JSON.stringify({
          prescription_id: id,
          mime: file.mimetype,
          content: file.buffer.toString('base64'),
        }),
      },
      20000,
    );
  } catch {
    result = { items: [], warnings: ['MANUAL_REVIEW_REQUIRED'], blocked: [] };
  }
  await prisma.prescription.updateMany({
    where: { id, status: 'uploaded' },
    data: { parse: result, status: 'pending_review' },
  });
  await publish('hub:' + hub, { type: 'new_prescription', id });
}

rxRouter.post(
  '/uploads/prescriptions',
  requireAuth,
  (req, res, next) => {
    upload(req, res, (err) => {
      if (err)
        return next(
          new AppError(413, 'FILE_TOO_LARGE', 'File too large or invalid multipart upload'),
        );
      next();
    });
  },
  async (req, res, next) => {
    try {
      const file = req.file;
      const userId = req.user!.id;
      const hub = z.string().min(1).parse(req.body.hub_id);
      if (!(await prisma.hub.findUnique({ where: { id: hub } })))
        throw new AppError(422, 'INVALID_HUB', 'Select a hub');
      const signatures: Record<string, string> = {
        'image/png': '89504e470d0a1a0a',
        'image/jpeg': 'ffd8ff',
        'application/pdf': '255044462d',
      };
      if (
        !file ||
        !signatures[file.mimetype] ||
        !file.buffer.subarray(0, 8).toString('hex').startsWith(signatures[file.mimetype])
      )
        throw new AppError(415, 'UNSUPPORTED_TYPE', 'Choose JPEG, PNG or PDF');
      const id = newId('rx');
      await storeFile(id, file);
      try {
        await prisma.$transaction([
          prisma.upload.create({
            data: {
              id,
              userId,
              storageKey: 'prescriptions/' + id,
              kind: fileKind(hub),
              mime: file.mimetype,
              sizeBytes: file.size,
            },
          }),
          prisma.prescription.create({ data: { id, userId, fileId: id } }),
        ]);
      } catch (error) {
        await removeFile(id);
        throw error;
      }
      res
        .status(201)
        .json({ id, file_id: id, status: 'uploaded', mime: file.mimetype, size_bytes: file.size });
      void parse(id, hub, file).catch(() =>
        prisma.prescription.updateMany({
          where: { id, status: 'uploaded' },
          data: { status: 'pending_review' },
        }),
      );
    } catch (err) {
      next(err);
    }
  },
);

async function pharmacist(user: AuthUser, id?: string) {
  const staff = await prisma.user.findUnique({ where: { id: user.id } });
  if (!staff?.isPharmacist || staff.role !== 'hub_staff' || !staff.hubId) throw forbidden();
  if (id && !(await prisma.upload.findFirst({ where: { id, kind: fileKind(staff.hubId) } })))
    throw forbidden();
  return { hub: staff.hubId, reg: staff.pharmacistRegNo };
}

rxRouter.get('/hub/prescriptions', requireAuth, async (req, res, next) => {
  try {
    const { hub } = await pharmacist(req.user!);
    const files = await prisma.upload.findMany({
      where: { kind: fileKind(hub) },
      select: { id: true },
    });
    const status = ['approved', 'needs_info', 'rejected'].includes(String(req.query.status))
      ? (req.query.status as PrescriptionStatus)
      : 'pending_review';
    const rows = await prisma.prescription.findMany({
      where: { id: { in: files.map((f) => f.id) }, status },
      orderBy: { createdAt: 'asc' },
    });
    const users = await prisma.user.findMany({
      where: { id: { in: rows.map((r) => r.userId) } },
      select: { id: true, phone: true },
    });
    const items = rows.map((r) => {
      const data = r.parse as { items?: { confidence: number }[]; blocked?: unknown[] } | null;
      const lines = data?.items ?? [];
      return {
        id: r.id,
        uploaded_at: r.createdAt,
        status,
        order_id: r.orderId,
        lines: lines.length,
        customer_masked_phone:
          '******' + (users.find((u) => u.id === r.userId)?.phone.slice(-4) ?? ''),
        lowest_confidence: lines.length ? Math.min(...lines.map((i) => i.confidence)) : 0,
        has_blocked: !!data?.blocked?.length,
      };
    });
    res.json({ items: items.sort((x, y) => x.lowest_confidence - y.lowest_confidence) });
  } catch (err) {
    next(err);
  }
});

rxRouter.get('/hub/prescriptions/:id', requireAuth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const { hub } = await pharmacist(req.user!, id);
    const rx = await prisma.prescription.findUniqueOrThrow({ where: { id } });
    const file = await prisma.upload.findUniqueOrThrow({ where: { id } });
    const available = await prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: 'cat_medicines',
        inventory: { some: { hubId: hub, quantity: { gt: 0 } } },
      },
      select: { id: true, nameEn: true, pricePaise: true },
    });
    const meds = await prisma.medicineMaster.findMany({
      where: { productId: { in: available.map((p) => p.id) }, schedule: { not: 'X' } },
    });
    const products = available.map((p) => {
      const med = meds.find((m) => m.productId === p.id);
      const alternatives = available.filter(
        (other) =>
          other.pricePaise < p.pricePaise &&
          med?.salt &&
          meds.some(
            (m) =>
              m.productId === other.id &&
              m.salt === med.salt &&
              m.strength === med.strength &&
              m.form === med.form,
          ),
      );
      return { ...p, alternatives };
    });
    res.json({
      id,
      status: rx.status,
      image_url: await signedFile(id),
      mime: file.mime,
      parse: rx.parse,
      products,
    });
  } catch (err) {
    next(err);
  }
});

const review = z.object({
  decision: z.enum(['approved', 'rejected', 'needs_info']),
  pharmacist_reg_no: z.string().trim().min(1),
  note: z.string().max(500).optional(),
  items: z
    .array(
      z.object({
        line_no: z.number().int().positive(),
        product_id: z.string().min(1),
        qty: z.number().int().positive(),
        generic_offered: z.boolean().default(false),
        generic_product_id: z.string().nullish(),
      }),
    )
    .max(100)
    .default([]),
});
rxRouter.post('/hub/prescriptions/:id/review', requireAuth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const user = req.user!;
    const { reg, hub } = await pharmacist(user, id);
    const body = review.parse(req.body);
    if (reg && reg !== body.pharmacist_reg_no) throw forbidden();
    const items = body.decision === 'approved' ? body.items : [];
    if (body.decision === 'approved' && !items.length)
      throw new AppError(422, 'NO_ITEMS', 'Verify at least one line');
    const meds = await prisma.medicineMaster.findMany({ where: { productId: { not: null } } });
    const lines = items.map((i) => {
      const med = meds.find((m) => m.productId === i.product_id);
      const alt = meds.find((m) => m.productId === i.generic_product_id);
      if (!med || med.schedule === 'X' || !med.salt || !med.strength || !med.form)
        throw new AppError(422, 'BLOCKED_MEDICINE', 'Choose a mapped, permitted medicine');
      if (
        i.generic_offered &&
        (!alt ||
          alt.schedule === 'X' ||
          alt.id === med.id ||
          alt.salt !== med.salt ||
          alt.strength !== med.strength ||
          alt.form !== med.form)
      )
        throw new AppError(422, 'INVALID_GENERIC', 'Verify salt, strength and form');
      return {
        prescriptionId: id,
        lineNo: i.line_no,
        productId: i.product_id,
        qty: i.qty,
        genericOffered: i.generic_offered,
        genericProductId: i.generic_offered ? i.generic_product_id : null,
      };
    });
    for (const line of lines) {
      for (const productId of [line.productId, line.genericProductId]) {
        if (!productId) continue;
        const stock = await prisma.inventory.findFirst({ where: { hubId: hub, productId } });
        if (!stock || stock.quantity - stock.reserved < line.qty)
          throw new AppError(409, 'OUT_OF_STOCK', 'Verify hub stock');
      }
    }
    const reviewedAt = new Date();
    await prisma.$transaction(async (tx) => {
      const changed = await tx.prescription.updateMany({
        where: { id, status: 'pending_review' },
        data: {
          status: body.decision,
          pharmacistRegNo: body.pharmacist_reg_no,
          reviewedBy: user.id,
          reviewedAt,
          note: body.note,
        },
      });
      if (!changed.count) throw new AppError(409, 'ALREADY_REVIEWED', 'Refresh the queue');
      if (lines.length) await tx.prescriptionItem.createMany({ data: lines });
      await tx.auditLog.create({
        data: {
          entity: 'prescription',
          entityId: id,
          actorUserId: user.id,
          action: body.decision,
          payload: { lines: lines.length },
        },
      });
    });
    res.json({ id, status: body.decision, reviewed_at: reviewedAt, reviewed_by: user.id });
  } catch (err) {
    next(err);
  }
});

rxRouter.get('/prescriptions/:id', requireAuth, async (req, res, next) => {
  try {
    const rx = await prisma.prescription.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
      include: { items: true },
    });
    if (!rx) throw forbidden();
    const products = await prisma.product.findMany({
      where: { id: { in: rx.items.flatMap((i) => [i.productId ?? '', i.genericProductId ?? '']) } },
    });
    const product = (id: string | null) => {
      const p = products.find((row) => row.id === id);
      return p && { product_id: p.id, name: p.nameEn, price_paise: p.pricePaise };
    };
    res.json({
      id: rx.id,
      status: rx.status,
      pharmacist_note: rx.note,
      order_id: rx.orderId,
      lines: (rx.parse as { items?: { raw_text: string }[] } | null)?.items?.map((i) => i.raw_text),
      items: rx.items.map((i) => ({
        id: i.id,
        qty: i.qty,
        ...product(i.productId),
        generic_offer: product(i.genericProductId) ?? null,
        accepted: i.customerAcceptedGeneric,
      })),
    });
  } catch (err) {
    next(err);
  }
});

rxRouter.post('/prescriptions/:id/consent', requireAuth, async (req, res, next) => {
  try {
    const { item_id, accepted } = z
      .object({ item_id: z.string(), accepted: z.boolean() })
      .parse(req.body);
    await prisma.$transaction(async (tx) => {
      const changed = await tx.prescriptionItem.updateMany({
        where: {
          id: item_id,
          prescriptionId: req.params.id,
          genericOffered: true,
          prescription: { userId: req.user!.id, orderId: null, status: 'approved' },
        },
        data: { customerAcceptedGeneric: accepted },
      });
      if (!changed.count) throw forbidden();
      await tx.auditLog.create({
        data: {
          actorUserId: req.user!.id,
          entity: 'prescription_item',
          entityId: item_id,
          action: 'generic_consent',
          payload: { accepted },
        },
      });
    });
    res.json({ accepted });
  } catch (err) {
    next(err);
  }
});
