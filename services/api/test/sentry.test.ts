import { describe, it, expect } from 'vitest';
import { maskPhone, scrubEvent } from '../src/lib/sentry.js';

describe('S2-DO-01 Sentry scrubbing', () => {
  it('masks phone numbers, keeping cc and last 4', () => {
    expect(maskPhone('OTP sent to +919812345678 now')).toBe('OTP sent to +91******5678 now');
    expect(maskPhone('+14155550123')).toBe('+1******0123');
  });

  it('redacts otp/secret keys and masks phones deep in an event', () => {
    const scrubbed = scrubEvent({
      message: 'login for +919812345678',
      extra: { otp: '482193', refresh_token: 'abc', nested: { phone: '+919811112222' } },
    }) as { message: string; extra: { otp: string; refresh_token: string; nested: { phone: string } } };
    expect(scrubbed.message).toBe('login for +91******5678');
    expect(scrubbed.extra.otp).toBe('[redacted]');
    expect(scrubbed.extra.refresh_token).toBe('[redacted]');
    expect(scrubbed.extra.nested.phone).toBe('+91******2222');
    expect(JSON.stringify(scrubbed)).not.toContain('9812345678');
  });
});
