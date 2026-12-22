// S9 customer app: dialling rules, offline retry, tabs and routes.
/* eslint-disable @typescript-eslint/no-require-imports */
declare const __dirname: string;
const { existsSync } = require('fs');
const { join } = require('path');

jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(async () => null), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));
jest.mock('../lib/api', () => ({ api: { post: jest.fn(), get: jest.fn() } }));

const { canDial, callNumber, flushPending, useSos, ASK_AGAIN_MS, DEMO_BUILD } = require('../lib/sos');
const { api } = require('../lib/api');
const { Linking } = require('react-native');

describe('S9-FE-03 calling', () => {
  it('AC3 a demo build never dials 112 or 911', () => {
    expect(DEMO_BUILD).toBe(true); // nothing but EXPO_PUBLIC_SOS_LIVE=1 turns this off
    expect(canDial(false, true)).toBe(false);
    expect(canDial(true, false)).toBe(false);
    expect(canDial(false, false)).toBe(true);
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const push = jest.fn();
    for (const number of ['112', '911']) callNumber(number, { push });
    expect(open).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledTimes(2);
  });
});

describe('S9-FE-03 offline', () => {
  const body = { item_id: 'aed', call_choice: 'called', place: { lat: 23, lng: 72, label: 'x' } };
  it('retries with the same key, so a retry never makes a second request', async () => {
    useSos.getState().queue(body);
    const key = useSos.getState().pending.key;
    api.post.mockRejectedValueOnce(new Error('offline'));
    await expect(flushPending()).rejects.toThrow('offline');
    api.post.mockResolvedValueOnce({ id: 'SOS-1', access_token: 't' });
    await flushPending();
    expect(api.post.mock.calls.map((c: unknown[]) => (c[2] as { headers: Record<string, string> }).headers['Idempotency-Key'])).toEqual([key, key]);
    expect(useSos.getState()).toMatchObject({ pending: null, open: { id: 'SOS-1', token: 't' } });
  });
  it('after 10 minutes it asks before sending', async () => {
    api.post.mockClear();
    useSos.getState().queue(body);
    useSos.setState({ pending: { ...useSos.getState().pending, since: Date.now() - ASK_AGAIN_MS - 1 } });
    await flushPending();
    expect(api.post).not.toHaveBeenCalled();
  });
});

describe('S9-FE-01 routes', () => {
  it('AC2 every old route still has its screen', () => {
    for (const route of ['(tabs)/home', '(tabs)/orders', '(tabs)/prescriptions', '(tabs)/profile', 'cart', 'checkout', 'search', 'talk', 'drop-point',
      'products', 'product/[id]', 'orders/[id]/detail', 'orders/[id]/track', 'orders/[id]/collect', 'refill-reminders', 'order-placed', '(tabs)/sos', '(tabs)/rent', 'activity', 'hospital', 'rentals/[id]']) {
      const base = join(__dirname, '..', 'app', route);
      expect([route, ['.tsx', '/index.tsx'].some((ext) => existsSync(base + ext))]).toEqual([route, true]);
    }
  });
});

describe('S9-FE-04 no arrival time', () => {
  it('AC2 the public follow screen has no minutes, countdown or arrival-time copy', () => {
    const en: Record<string, string> = require('../locales/en.json');
    const publicSos = Object.entries(en).filter(([k]) => k.startsWith('sos'));
    for (const [key, text] of publicSos) {
      expect([key, /\bmin(s|ute|utes)?\b|\bETA\b|help is on the way|arrives? in|arriving/i.test(text)]).toEqual([key, false]);
    }
  });
});
