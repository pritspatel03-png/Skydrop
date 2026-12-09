import { describe, it, expect, beforeEach, vi } from 'vitest';

// Switch the provider to verifynow for this file, then load the module fresh.
vi.stubEnv('SMS_PROVIDER', 'verifynow');
vi.stubEnv('VERIFYNOW_CUSTOMER_ID', 'C-TEST');
vi.stubEnv('VERIFYNOW_AUTH_KEY', 'base64key');

const phone = { e164: '+919812345678', countryCode: '91', national: '9812345678' };

function mockFetch(handler: (url: string, init: RequestInit) => { status: number; body: unknown }) {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    const { status, body } = handler(String(url), init);
    return { status, ok: status >= 200 && status < 300, json: async () => body } as unknown as Response;
  }));
}

async function provider() {
  const mod = await import('../src/lib/sms.js');
  const p = mod.getOtpProvider();
  if (p.kind !== 'remote') throw new Error('expected remote provider');
  return p;
}

describe('GOLIVE-1 VerifyNow provider', () => {
  beforeEach(() => {
    vi.resetModules(); // clear the cached auth token between tests
  });

  it('start() gets a token then returns the verificationId', async () => {
    const calls: string[] = [];
    mockFetch((url) => {
      calls.push(url);
      if (url.includes('/auth/v1/authentication/token')) return { status: 200, body: { status: 200, token: 'TKN' } };
      if (url.includes('/verification/v3/send')) return { status: 200, body: { responseCode: 200, message: 'SUCCESS', data: { verificationId: 2949 } } };
      return { status: 404, body: {} };
    });
    const p = await provider();
    expect(await p.start(phone)).toEqual({ verificationId: '2949' });
    expect(calls.some((u) => u.includes('authToken') === false && u.includes('/send'))).toBe(true);
  });

  it('check() maps 200/702/705/703 correctly', async () => {
    const make = (body: unknown) => {
      mockFetch((url) => (url.includes('/token') ? { status: 200, body: { token: 'T' } } : { status: 200, body }));
      return provider();
    };
    expect(await (await make({ responseCode: 200, data: { verificationStatus: 'VERIFICATION_COMPLETED' } })).check('1', '111111')).toBe('ok');
    vi.resetModules();
    expect(await (await make({ responseCode: 702, data: { responseCode: '702' } })).check('1', '000000')).toBe('wrong');
    vi.resetModules();
    expect(await (await make({ data: { responseCode: '705' } })).check('1', '000000')).toBe('expired');
    vi.resetModules();
    expect(await (await make({ data: { responseCode: '703' } })).check('1', '000000')).toBe('already');
  });

  it('send failure maps to SMS_PROVIDER_ERROR (502)', async () => {
    mockFetch((url) => (url.includes('/token') ? { status: 200, body: { token: 'T' } } : { status: 500, body: { responseCode: 500 } }));
    const p = await provider();
    await expect(p.start(phone)).rejects.toMatchObject({ status: 502, code: 'SMS_PROVIDER_ERROR' });
  });

  it('network error maps to SMS_PROVIDER_ERROR (502)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('ECONNREFUSED'); }));
    const p = await provider();
    await expect(p.start(phone)).rejects.toMatchObject({ status: 502, code: 'SMS_PROVIDER_ERROR' });
  });
});
