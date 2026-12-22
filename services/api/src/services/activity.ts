// S9-FE-02: deliveries, rentals and SOS requests in one list, newest first. Merged on the server.
import { prisma } from '../lib/prisma.js';
import { SOS_ITEMS } from './sos.js';
import { dayDiff, localToday, ymd } from './rent.js';

export interface Activity {
  kind: 'order' | 'rental' | 'sos'; id: string; title: string; status: string; status_label: string; at: string;
  total_paise?: number;
}
const words = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');

export async function activity(
  userId: string, q: { kind?: Activity['kind']; limit: number; cursor?: string }, now = new Date(),
): Promise<{ items: Activity[]; next_cursor: string | null }> {
  // Cursor = "time|id" of the last row, so equal times never repeat or vanish.
  const [at, id] = q.cursor ? q.cursor.split('|') : [];
  const before = at ? new Date(at) : null;
  const after = (field: 'createdAt' | 'sentAt') => (before ? { OR: [{ [field]: { lt: before } }, { [field]: before, id: { lt: id } }] } : {});
  const take = q.limit + 1;
  const want = (k: Activity['kind']) => !q.kind || q.kind === k;

  const [orders, rentals, requests] = await Promise.all([
    want('order') ? prisma.order.findMany({
      where: { userId, ...after('createdAt') }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take,
      include: { items: { include: { product: { select: { nameEn: true } } } } },
    }) : [],
    want('rental') ? prisma.rentalBooking.findMany({
      where: { userId, ...after('createdAt') }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take,
    }) : [],
    want('sos') ? prisma.sosRequest.findMany({
      where: { userId, ...after('sentAt') }, orderBy: [{ sentAt: 'desc' }, { id: 'desc' }], take,
    }) : [],
  ]);
  const names = new Map((await prisma.rentalItem.findMany()).map((i) => [i.id, i.name]));

  const all: Activity[] = [
    ...orders.map((o) => ({
      kind: 'order' as const, id: o.id, status: o.status, status_label: words(o.status), at: o.createdAt.toISOString(),
      title: o.items[0] ? o.items[0].product.nameEn + (o.items.length > 1 ? ` + ${o.items.length - 1} more` : '') : 'Order',
      total_paise: o.totalPaise,
    })),
    ...rentals.map((b) => {
      const left = dayDiff(localToday(b.tz, now), ymd(b.toDate));
      return {
        kind: 'rental' as const, id: b.id, title: names.get(b.itemId) ?? b.itemId, status: b.status, at: b.createdAt.toISOString(),
        status_label: b.status === 'in_use' && left >= 0 ? `${left} days left` : words(b.status),
        total_paise: b.paidPaise - b.refundedPaise,
      };
    }),
    // SOS entries show only the item, date and result. Never a price.
    ...requests.map((r) => ({
      kind: 'sos' as const, id: r.id, title: SOS_ITEMS.find((i) => i.id === r.itemId)?.name ?? 'SOS', status: r.status,
      status_label: words(r.status), at: r.sentAt.toISOString(),
    })),
  ].sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id));

  const items = all.slice(0, q.limit);
  const last = items.at(-1);
  return { items, next_cursor: all.length > q.limit && last ? `${last.at}|${last.id}` : null };
}
