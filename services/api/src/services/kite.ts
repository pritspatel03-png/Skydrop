// S7-BE-02: kite season (Uttarayan). A rule checked per drop point, so allowed pads keep flying.
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';

const key = 'kite_mode';
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const IST_MS = 330 * 60000;

export const kiteInput = z.object({
  enabled: z.boolean(),
  date_from: z.string(),
  date_to: z.string(),
  blocked_hours: z.array(z.object({ from: z.string(), to: z.string() })).max(4),
  allowed_drop_point_ids: z.array(z.string()),
  message: z.string().trim().min(1).max(200),
});
export type KiteSettings = z.infer<typeof kiteInput>;

export const KITE_DEFAULTS: KiteSettings = {
  enabled: false,
  date_from: '2027-01-10',
  date_to: '2027-01-17',
  blocked_hours: [{ from: '07:00', to: '19:30' }],
  allowed_drop_point_ids: [],
  message: 'Kite season: drone deliveries only before 7 AM and after 7:30 PM until 17 Jan. Bikes deliver all day.',
};

/** Is the blocked window running at `now` (IST)? Returns when it ends. */
export function kiteWindow(s: KiteSettings, now = new Date()): { active: boolean; until: string | null } {
  const ist = new Date(now.getTime() + IST_MS).toISOString();
  const date = ist.slice(0, 10);
  const time = ist.slice(11, 16);
  const hit = s.enabled && date >= s.date_from && date <= s.date_to
    ? s.blocked_hours.find((h) => time >= h.from && time < h.to)
    : undefined;
  return { active: Boolean(hit), until: hit?.to ?? null };
}

async function row() {
  const found = await prisma.setting.findUnique({ where: { key } });
  const parsed = kiteInput.safeParse(found?.value);
  return { settings: parsed.success ? parsed.data : KITE_DEFAULTS, version: found?.version ?? 0, updatedAt: found?.updatedAt };
}

export async function kiteBlocks(dropPointId: string, now = new Date()): Promise<boolean> {
  const { settings } = await row();
  return kiteWindow(settings, now).active && !settings.allowed_drop_point_ids.includes(dropPointId);
}

export async function getKite() {
  const { settings, version, updatedAt } = await row();
  const window = kiteWindow(settings);
  const start = new Date(Math.floor((Date.now() + IST_MS) / 86400000) * 86400000 - IST_MS);
  const [movedToBike, waiting] = await Promise.all([
    prisma.orderEvent.count({ where: { note: 'kite season: sent by bike', createdAt: { gte: start } } }),
    prisma.order.count({ where: { status: 'ready', mode: 'drone', paymentStatus: 'paid' } }),
  ]);
  return {
    ...settings,
    version,
    updated_at: updatedAt?.toISOString() ?? null,
    active_now: window.active,
    blocked_until: window.until,
    moved_to_bike_today: movedToBike,
    waiting_for_battery: waiting,
  };
}

export async function putKite(input: KiteSettings, userId: string) {
  const valid = (d: string) => DAY.test(d) && !Number.isNaN(Date.parse(d));
  if (!valid(input.date_from) || !valid(input.date_to) || input.date_from > input.date_to)
    throw new AppError(422, 'INVALID_DATE_RANGE', 'Check the kite season dates');
  if (input.blocked_hours.some((h) => !TIME.test(h.from) || !TIME.test(h.to) || h.from >= h.to))
    throw new AppError(422, 'INVALID_TIME', 'Use HH:MM, with the start before the end');
  await prisma.$transaction(async (tx) => {
    await tx.setting.upsert({
      where: { key },
      create: { key, value: input, updatedBy: userId },
      update: { value: input, version: { increment: 1 }, updatedBy: userId },
    });
    // Older builds paused the whole city with a hold row; the rule above replaces it.
    await tx.hold.updateMany({ where: { type: 'kite', active: true }, data: { active: false, endsAt: new Date() } });
    await tx.auditLog.create({ data: { action: 'kite_mode', actorUserId: userId, entity: 'setting', entityId: key, payload: input } });
  });
  return getKite();
}
