import { describe, it, expect } from 'vitest';
import { validatePhone } from '../src/lib/phone.js';

// Test env leaves ALLOWED_PHONE_PREFIXES at its +91 default.
describe('GOLIVE-1 phone validation', () => {
  it('accepts a valid +91 mobile and returns parts', () => {
    const p = validatePhone('+919812345678');
    expect(p).toEqual({ e164: '+919812345678', countryCode: '91', national: '9812345678' });
  });

  it('rejects a +1 number when only +91 is allowed', () => {
    expect(() => validatePhone('+14155550123')).toThrowError(/INVALID_PHONE|start with/);
  });

  it('rejects malformed numbers', () => {
    expect(() => validatePhone('+91123')).toThrow();
    expect(() => validatePhone('not a phone')).toThrow();
  });
});
