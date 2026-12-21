import { createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { homedir } from 'node:os';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../lib/config.js';
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';

const bucket = process.env.RX_BUCKET;
const s3 = bucket
  ? new S3Client({
      endpoint: process.env.RX_ENDPOINT,
      forcePathStyle: true,
      region: process.env.AWS_REGION ?? 'auto',
    })
  : null;
const dir = join(homedir(), '.skydrop', 'rx', config.NODE_ENV);
const object = (id: string) => ({ Bucket: bucket, Key: (id.startsWith('pod_') ? 'delivery-photos/' : 'prescriptions/') + id });
const sign = (id: string, exp: string) =>
  createHmac('sha256', config.JWT_SECRET)
    .update('rx:' + id + ':' + exp)
    .digest('hex');

export async function storeFile(id: string, file: Express.Multer.File) {
  if (s3)
    return s3.send(
      new PutObjectCommand({ ...object(id), Body: file.buffer, ContentType: file.mimetype }),
    );
  if (config.NODE_ENV === 'production')
    throw new AppError(503, 'STORAGE_REQUIRED', 'Configure private storage');
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await writeFile(join(dir, id), file.buffer, { flag: 'wx', mode: 0o600 });
}

export async function signedFile(id: string) {
  if (s3) return getSignedUrl(s3, new GetObjectCommand(object(id)), { expiresIn: 600 });
  const exp = String(Date.now() + 600000);
  return '/api/v1/files/' + id + '?expires=' + exp + '&sig=' + sign(id, exp);
}

export async function localFile(id: string, exp: string, sig: string) {
  if (
    s3 ||
    config.NODE_ENV === 'production' ||
    !/^(rx|pod)_[A-Z0-9]+$/.test(id) ||
    !/^\d{13}$/.test(exp) ||
    Number(exp) <= Date.now() ||
    !/^[a-f0-9]{64}$/.test(sig) ||
    !timingSafeEqual(Buffer.from(sig), Buffer.from(sign(id, exp)))
  )
    throw new AppError(403, 'URL_EXPIRED', 'Invalid or expired link');
  const upload = await prisma.upload.findUnique({ where: { id } });
  if (!upload) throw new AppError(404, 'FILE_NOT_FOUND', 'File unavailable');
  return { mime: upload.mime!, bytes: await readFile(join(dir, id)) };
}

export async function removeFile(id: string) {
  if (!/^(rx|pod)_[A-Z0-9]+$/.test(id)) throw new Error('Invalid file ID');
  if (s3) await s3.send(new DeleteObjectCommand(object(id)));
  else await rm(join(dir, id), { force: true });
}

export async function expireFiles() {
  const orders = await prisma.order.findMany({
    where: {
      deliveredAt: { lt: new Date(Date.now() - 30 * 86400000) },
      prescriptionFileId: { not: null },
    },
    select: { prescriptionFileId: true },
  });
  for (const order of orders) {
    const id = order.prescriptionFileId!;
    if (!(await prisma.upload.findUnique({ where: { id } }))) continue;
    await removeFile(id);
    await prisma.upload.deleteMany({ where: { id } });
  }
}
