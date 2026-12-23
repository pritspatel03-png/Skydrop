import './s9env.js';
import { afterAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { signAccess } from '../src/lib/jwt.js';
import { push, registerToken } from '../src/services/push.js';

vi.hoisted(() => { process.env.PUSH_ENABLED = 'true'; }); // before the config module loads

const app = createApp();
const bearer = (id: string, role: string) => `Bearer ${signAccess({ sub: id, role, hub_id: null, is_pharmacist: false })}`;
const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ data: [{ details: { error: 'DeviceNotRegistered' } }] })));
vi.stubGlobal('fetch', fetchMock);
afterAll(() => vi.unstubAllGlobals());

describe('phone notifications', () => {
  it('refuses a bad token and a customer posing as a hub device', async () => {
    const post = (body: object) => request(app).post('/api/v1/me/push-token').set('Authorization', bearer('usr_push', 'customer')).send(body);
    expect((await post({ token: 'nope', app: 'customer' })).status).toBe(400);
    expect((await post({ token: 'ExponentPushToken[abc]', app: 'hub' })).status).toBe(403);
    expect((await post({ token: 'ExponentPushToken[abc]', app: 'customer' })).status).toBeLessThan(300);
  });
  it('sends to the right app only and forgets a phone that is gone', async () => {
    await registerToken('usr_push', 'customer', 'ExponentPushToken[abc]');
    push(['usr_push'], 'hub', { title: 't', body: 'b', data: {} });
    push(['usr_push'], 'customer', { title: 't', body: 'b', data: {}, sos: true });
    await vi.waitFor(async () => expect(await prisma.pushToken.count({ where: { userId: 'usr_push' } })).toBe(0));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)[0]).toMatchObject({ channelId: 'sos', sound: 'alarm.wav' });
  });
});
