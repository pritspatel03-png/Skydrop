import { describe, it, expect } from 'vitest';
import { formatPaise } from '../src/format.js';
import { ApiError, friendlyMessage } from '../src/errors.js';

describe('formatPaise', () => {
  it('shows whole rupees without decimals', () => {
    expect(formatPaise(13300)).toBe('Rs 133');
  });
  it('shows paise with two decimals', () => {
    expect(formatPaise(13350)).toBe('Rs 133.50');
  });
  it('handles zero', () => {
    expect(formatPaise(0)).toBe('Rs 0');
  });
});

describe('ApiError / friendly messages', () => {
  it('maps a known code to friendly text', () => {
    const err = new ApiError('VALIDATION_ERROR', 'raw', 400);
    expect(err.friendly('en')).toMatch(/check the details/i);
  });
  it('falls back for an unknown code', () => {
    expect(friendlyMessage('SOMETHING_NEW')).toMatch(/went wrong/i);
  });
  it('falls back to en for a language with no entry yet', () => {
    expect(friendlyMessage('NOT_FOUND', 'gu')).toBe(friendlyMessage('NOT_FOUND', 'en'));
  });
});
