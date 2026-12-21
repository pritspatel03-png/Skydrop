import { expect, it, vi } from 'vitest';
import { SampleClient } from '../lib/sandbox';
import type { OpsOrder } from '../lib/ops';

it('isolates test orders and rejects unsupported requests without network access', async () => {
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  try {
    const client = new SampleClient();
    const path = '/api/v1/ops/orders';
    const { items } = await client.get<{ items: OpsOrder[] }>(path);
    expect(items).toHaveLength(42);
    const order = items.find((o) => o.status === 'packing')!;
    await client.post(path + '/' + order.id + '/hold', { reason: 'Test hold' });
    const held = await client.get<{ items: OpsOrder[] }>(path + '?status=on_hold');
    expect(held.items.some((o) => o.id === order.id)).toBe(true);
    expect(order.status).toBe('packing');
    await expect(client.post('/api/v1/auth/logout', {})).rejects.toThrow();
    expect(fetchSpy).not.toHaveBeenCalled();
  } finally {
    fetchSpy.mockRestore();
  }
});
