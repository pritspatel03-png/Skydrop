import { randomUUID } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { redis } from './redis.js';

// WS fan-out bus. publish() emits locally (the in-process WS gateway and tests
// consume this) and mirrors to Redis so other API instances see it too; a
// subscriber bridge re-emits messages from *other* instances (deduped by id).

export interface BusMessage {
  channel: string;
  message: Record<string, unknown>;
}

const emitter = new EventEmitter();
emitter.setMaxListeners(0);
const INSTANCE = randomUUID();
const REDIS_CHANNEL = 'ws_events';

let bridgeStarted = false;

export function onEvent(fn: (channel: string, message: Record<string, unknown>) => void): () => void {
  const handler = (m: BusMessage) => fn(m.channel, m.message);
  emitter.on('event', handler);
  return () => emitter.off('event', handler);
}

export async function publish(channel: string, message: Record<string, unknown>): Promise<void> {
  emitter.emit('event', { channel, message } satisfies BusMessage);
  try {
    await redis.publish(REDIS_CHANNEL, JSON.stringify({ from: INSTANCE, channel, message }));
  } catch {
    // best effort; local delivery already happened
  }
}

// Start once, from the WS gateway: bridge other instances' messages onto the
// local emitter. Uses a dedicated subscriber connection.
export async function startEventBridge(): Promise<void> {
  if (bridgeStarted) return;
  bridgeStarted = true;
  const sub = redis.duplicate();
  await sub.subscribe(REDIS_CHANNEL);
  sub.on('message', (_ch, raw) => {
    try {
      const parsed = JSON.parse(raw) as { from: string; channel: string; message: Record<string, unknown> };
      if (parsed.from === INSTANCE) return; // already delivered locally
      emitter.emit('event', { channel: parsed.channel, message: parsed.message } satisfies BusMessage);
    } catch {
      /* ignore malformed */
    }
  });
}
