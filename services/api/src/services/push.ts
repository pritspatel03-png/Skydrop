// Phone notifications through the Expo push service. Off unless PUSH_ENABLED=true.
// Messages carry ids and states only: never a place, phone, item, time estimate or hospital reference.
import { config } from '../lib/config.js';
import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';

export type App = 'customer' | 'hub';
export interface Message { title: string; body: string; data: Record<string, string>; sos?: boolean }

export async function registerToken(userId: string, app: App, token: string) {
  // A phone belongs to whoever signed in on it last.
  await prisma.pushToken.upsert({ where: { token }, update: { userId, app }, create: { token, userId, app } });
}
export async function removeToken(userId: string, token: string) {
  await prisma.pushToken.deleteMany({ where: { token, userId } });
}

async function send(userIds: string[], app: App, m: Message) {
  if (!config.PUSH_ENABLED || !userIds.length) return;
  const tokens = await prisma.pushToken.findMany({ where: { userId: { in: userIds }, app }, select: { token: true } });
  if (!tokens.length) return;
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10_000),
    // shortcut: one batch (Expo takes 100); split it if a hub ever has more devices.
    body: JSON.stringify(tokens.slice(0, 100).map(({ token }) => ({
      to: token, title: m.title, body: m.body, data: m.data, priority: 'high',
      ...(m.sos ? { sound: 'alarm.wav', channelId: 'sos' } : { sound: 'default', channelId: 'default' }),
    }))),
  });
  const out = (await res.json()) as { data?: { details?: { error?: string } }[] };
  const gone = tokens.filter((_, i) => out.data?.[i]?.details?.error === 'DeviceNotRegistered').map((t) => t.token);
  if (gone.length) await prisma.pushToken.deleteMany({ where: { token: { in: gone } } });
}

/** Never awaited by the caller: a slow or dead push service must not delay help. */
export function push(userIds: string[] | Promise<string[]>, app: App, message: Message) {
  void Promise.resolve(userIds).then((ids) => send(ids, app, message)).catch(() => logger.warn({ app }, 'push failed'));
}

export const hubStaff = async (hubId: string) =>
  (await prisma.user.findMany({ where: { hubId, role: 'hub_staff' }, select: { id: true } })).map((u) => u.id);
