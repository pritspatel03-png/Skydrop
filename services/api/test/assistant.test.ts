import { afterAll, describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/mlClient.js', () => ({
  mlFetch: vi.fn(async () => ({
    transcript: 'add milk', reply_text: 'Added milk.', reply_audio_b64: null, reply_audio_mime: null,
    cart_changes: [{ op: 'add', product_id: 'prd_x', qty: 1 }], actions: ['SHOW_CART'],
    needs_pharmacist: false, refused: false, tool_log: [{ tool: 'add_to_cart' }], engine: 'rules',
  })),
}));

const { prisma } = await import('../src/lib/prisma.js');
const { redis } = await import('../src/lib/redis.js');
const { assistantMessage } = await import('../src/services/assistant.js');

const USER = 'usr_as';

afterAll(async () => {
  await prisma.assistantSession.deleteMany({ where: { userId: USER } });
  await prisma.user.deleteMany({ where: { id: USER } });
  await redis.del(`assistant:${USER}`);
  await prisma.$disconnect();
});

describe('S7-BE-03 / S7-ML-02 assistant API', () => {
  it('returns cart changes, logs tool calls, and refuses the 21st message in a minute', async () => {
    await prisma.user.create({ data: { id: USER, phone: '+919999900095', role: 'customer', language: 'en' } });
    await redis.del(`assistant:${USER}`);
    const send = (session_id?: string) => assistantMessage(USER, { text: 'add milk', cart: [], session_id });

    const first = await send();
    expect(first.cart_changes).toEqual([{ op: 'add', product_id: 'prd_x', qty: 1 }]);
    const stored = await prisma.assistantSession.findUniqueOrThrow({ where: { id: first.session_id } });
    expect(stored.messages).toMatchObject([{ role: 'user' }, { role: 'assistant', tools: [{ tool: 'add_to_cart' }] }]);

    for (let i = 0; i < 19; i++) await send(first.session_id);
    await expect(send(first.session_id)).rejects.toMatchObject({ status: 429, code: 'TOO_MANY_REQUESTS' });
  });
});
