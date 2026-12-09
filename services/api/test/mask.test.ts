import { describe, it, expect } from 'vitest';
import { maskShallow, maskPhone } from '../src/lib/mask.js';

// The logger pipes every arg through maskShallow, so phones never hit the logs.
describe('GOLIVE-2 log phone masking', () => {
  it('masks a phone in a log message string', () => {
    expect(maskShallow('SMS to +919812345678 queued')).toBe('SMS to +91******5678 queued');
  });

  it('masks phones in top-level fields of a log object', () => {
    const out = maskShallow({ phone: '+919812345678', msg: 'sent' }) as { phone: string; msg: string };
    expect(out.phone).toBe('+91******5678');
    expect(out.msg).toBe('sent');
  });

  it('leaves short/non-phone strings alone', () => {
    expect(maskPhone('order ord_123')).toBe('order ord_123');
  });
});
