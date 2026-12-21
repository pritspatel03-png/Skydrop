import { describe, expect, it } from 'vitest';
import { KITE_DEFAULTS, kiteWindow } from '../src/services/kite.js';

const on = { ...KITE_DEFAULTS, enabled: true };
const ist = (hhmm: string, day = '2027-01-14') => new Date(`${day}T${hhmm}:00+05:30`);

describe('S7-BE-02 kite window', () => {
  it('blocks inside blocked hours and dates', () => expect(kiteWindow(on, ist('10:00')).active).toBe(true));
  it('works normally outside the hours', () => expect(kiteWindow(on, ist('20:00')).active).toBe(false));
  it('works normally outside the dates', () => expect(kiteWindow(on, ist('10:00', '2027-01-20')).active).toBe(false));
});
