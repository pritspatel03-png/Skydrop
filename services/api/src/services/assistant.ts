// S7-BE-03: the app's only door to the assistant. Cart changes are applied by the app
// (the cart lives on the phone) and priced by the normal cart quote.
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { redis } from '../lib/redis.js';
import { newId } from '../lib/ids.js';
import { mlFetch } from '../lib/mlClient.js';
import { rateLimit } from '../lib/ratelimit.js';

const SESSION_MS = 30 * 60000;
const AUDIO_TTL_S = 600;

export const assistantInput = z.object({
  session_id: z.string().max(40).optional(),
  text: z.string().trim().min(1).max(500).optional(),
  hub_id: z.string().max(40).optional(),
  cart: z.preprocess(
    (v) => (typeof v === 'string' ? JSON.parse(v) : v),
    z.array(z.object({ product_id: z.string(), qty: z.number().int().positive() })).max(50).default([]),
  ),
});

// S9-FE-03: the assistant never answers an emergency. A fixed rule, so no model can talk past it.
const EMERGENCY = /\b(emergency|ambulance|heart attack|cardiac arrest|chest pain|not breathing|stopped breathing|not waking( up)?|won'?t wake|can'?t breathe|unconscious|collapsed|fainted|severe(ly)? bleeding|bleeding (a lot|badly)|stroke|seizure|choking|overdose|sos)\b/i;
export const isEmergency = (text: string) => EMERGENCY.test(text);
export const EMERGENCY_REPLY = 'This sounds like an emergency. Call 112 now (911 in Canada). SkyDrop is not an ambulance.';

interface Message { role: 'user' | 'assistant'; content: string; at: string; tools?: unknown }
interface MlTurn {
  transcript: string; reply_text: string; reply_audio_b64: string | null; reply_audio_mime: string | null;
  cart_changes: { op: 'add' | 'remove'; product_id: string; qty: number }[]; actions: string[];
  needs_pharmacist: boolean; refused: boolean; tool_log: unknown; engine: string;
}

export async function assistantMessage(userId: string, input: z.infer<typeof assistantInput>, audio?: Buffer) {
  await rateLimit(`assistant:${userId}`, 20, 60);

  const found = input.session_id
    ? await prisma.assistantSession.findFirst({ where: { id: input.session_id, userId } })
    : null;
  const past = (found?.messages ?? []) as unknown as Message[];
  const last = past.length ? Date.parse(past[past.length - 1].at) : 0;
  const session = found && Date.now() - last < SESSION_MS ? found : null;
  const history = session ? past : [];

  const latest = await prisma.order.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' }, select: { status: true, hubId: true } });
  const delivered = await prisma.order.findFirst({
    where: { userId, status: 'delivered' }, orderBy: { createdAt: 'desc' }, include: { items: true },
  });
  const hubId = input.hub_id ?? latest?.hubId;
  const products = await prisma.product.findMany({
    where: { isActive: true, ...(hubId ? { inventory: { some: { hubId } } } : {}) },
    orderBy: { sku: 'asc' },
    select: { id: true, nameEn: true, needsPrescription: true, maxQtyPerOrder: true },
  });

  const turn = await mlFetch<MlTurn>('/ml/v1/assistant/turn', {
    method: 'POST',
    body: JSON.stringify({
      text: audio ? undefined : input.text,
      audio_b64: audio?.toString('base64'),
      speak: true,
      history: history.map(({ role, content }) => ({ role, content })),
      catalog: products.map((p) => ({ id: p.id, name: p.nameEn, rx: p.needsPrescription, max_qty: p.maxQtyPerOrder })),
      last_order: delivered?.items.map((i) => ({ product_id: i.productId, qty: i.qty })) ?? [],
      order_status: latest?.status ?? null,
      cart: input.cart,
    }),
  }, 30000);
  if (isEmergency(turn.transcript)) {
    Object.assign(turn, { reply_text: EMERGENCY_REPLY, reply_audio_b64: null, cart_changes: [], actions: ['emergency'], needs_pharmacist: false, refused: true });
  }

  let replyAudio: string | null = null;
  if (turn.reply_audio_b64) {
    // Unguessable and short-lived, so a plain <audio> player can fetch it without a header.
    const token = randomUUID();
    try {
      await redis.set(`assistant-audio:${token}`, `${turn.reply_audio_mime};${turn.reply_audio_b64}`, 'EX', AUDIO_TTL_S);
      replyAudio = `/api/v1/assistant/audio/${token}`;
    } catch { /* the app falls back to the phone's own voice */ }
  }

  const at = new Date().toISOString();
  const messages = [
    ...history,
    { role: 'user', content: turn.transcript, at },
    { role: 'assistant', content: turn.reply_text, at, tools: turn.tool_log },
  ] as object[];
  const id = session?.id ?? newId('as');
  await prisma.assistantSession.upsert({
    where: { id },
    create: { id, userId, messages },
    update: { messages },
  });

  return {
    session_id: id,
    transcript: turn.transcript,
    reply_text: turn.reply_text,
    reply_audio_url: replyAudio,
    cart_changes: turn.refused ? [] : turn.cart_changes,
    actions: turn.actions,
    needs_pharmacist: turn.needs_pharmacist,
    refused: turn.refused,
  };
}

export async function replyAudio(token: string): Promise<{ mime: string; body: Buffer } | null> {
  const value = await redis.get(`assistant-audio:${token}`);
  if (!value) return null;
  const cut = value.indexOf(';');
  return { mime: value.slice(0, cut), body: Buffer.from(value.slice(cut + 1), 'base64') };
}

export const expireAssistantSessions = () =>
  prisma.assistantSession.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 30 * 86400000) } } });
