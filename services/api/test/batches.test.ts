import { describe, expect, it } from 'vitest';
import { fefo, suggestionFor } from '../src/services/batches';

const on = new Date('2026-12-08');
const batch = (id: string, expiry: string, qty: number) => ({ id, batchNo: id, expiryDate: new Date(expiry), qty });

describe('S7-BE-04 batches', () => {
  const stock = [batch('late', '2027-06-01', 10), batch('gone', '2026-12-07', 10), batch('soon', '2026-12-20', 2)];

  it('AC1 picks the earliest valid batch first', () => {
    expect(fefo(stock, 5, on).picks.map((p) => [p.batch.id, p.qty])).toEqual([['soon', 2], ['late', 3]]);
  });
  it('AC2 never picks an expired batch', () => {
    const { picks, short } = fefo(stock, 20, on);
    expect(picks.some((p) => p.batch.id === 'gone')).toBe(false);
    expect(short).toBe(8);
  });
  it('AC3 follows the 60 / 30 / 15 day rules', () => {
    expect([59, 30, 29, 15, 14].map((d) => suggestionFor(d, true))).toEqual(
      ['MOVE_TO_HUB', 'MOVE_TO_HUB', 'DISCOUNT', 'DISCOUNT', 'RETURN_TO_DISTRIBUTOR']);
    expect(suggestionFor(60, true)).toBeNull();
    expect(suggestionFor(45, false)).toBeNull();
  });
});
