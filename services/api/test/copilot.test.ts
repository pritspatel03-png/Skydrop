// S7-ML-03/04 against a real database: what the read-only role can and cannot do.
import { describe, expect, it } from 'vitest';
import { runReadOnly } from '../src/services/copilot';
import { dailyNumbers } from '../src/services/dailySummary';

describe('S7-ML-03 copilot role', () => {
  it('reads the report views', async () => {
    for (const view of ['v_orders', 'v_order_items', 'v_stock', 'v_flights', 'v_weather'])
      await expect(runReadOnly(`SELECT * FROM ${view} LIMIT 1`)).resolves.toBeTruthy();
  });
  it('cannot read tables or write, even if the SQL guard were bypassed', async () => {
    await expect(runReadOnly('SELECT phone FROM users')).rejects.toThrow(/permission denied/i);
    await expect(runReadOnly('DELETE FROM v_stock')).rejects.toThrow();
  });
  it('S7-ML-04 counts a day', async () => {
    await expect(dailyNumbers('2026-01-01')).resolves.toMatchObject({ orders: 0, late: 0 });
  });
});
