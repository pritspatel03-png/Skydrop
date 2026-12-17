import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';

export async function checkRx(
  userId: string,
  hubId: string,
  fileId: string | null | undefined,
  items: { productId: string; qty: number }[],
  orderId?: string,
) {
  const ids = items.map((i) => i.productId);
  const [required, meds] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: ids }, needsPrescription: true },
      select: { id: true },
    }),
    prisma.medicineMaster.findMany({ where: { productId: { in: ids }, schedule: { not: 'otc' } } }),
  ]);
  if (meds.some((m) => m.schedule === 'X'))
    throw new AppError(422, 'SCHEDULE_X_BLOCKED', 'Restricted medicine');
  const needed = new Set([...required.map((p) => p.id), ...meds.map((m) => m.productId!)]);
  if (!needed.size && !fileId) return;
  if (!fileId) throw new AppError(422, 'PRESCRIPTION_REQUIRED', 'Upload a prescription');
  const file = await prisma.upload.findUnique({ where: { id: fileId } });
  if (!file || file.userId !== userId || file.kind !== 'prescription:' + hubId)
    throw new AppError(403, 'FORBIDDEN', 'Prescription unavailable');
  const rx = await prisma.prescription.findUnique({
    where: { id: fileId },
    include: { items: true },
  });
  if (
    !rx ||
    rx.userId !== userId ||
    rx.orderId !== (orderId ?? null) ||
    rx.status !== 'approved' ||
    !rx.reviewedBy ||
    !rx.pharmacistRegNo
  )
    throw new AppError(422, 'PRESCRIPTION_NOT_APPROVED', 'Wait for pharmacist approval');
  for (const id of needed) {
    const allowed = rx.items
      .filter((i) => (i.customerAcceptedGeneric ? i.genericProductId : i.productId) === id)
      .reduce((n, i) => n + (i.qty ?? 0), 0);
    if (items.filter((i) => i.productId === id).reduce((n, i) => n + i.qty, 0) > allowed)
      throw new AppError(422, 'PRESCRIPTION_MISMATCH', 'Check the approved medicine and quantity');
  }
}
