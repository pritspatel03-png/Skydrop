import { expect, it } from 'vitest';
import { chooseDelivery, hubOpen } from '../src/services/delivery.js';

it('chooses by upper bound and excludes grounded aircraft', () => {
  const input = { drone: 9, spread: 2, bike: 7, bikeRange: [4,12], bikeSource: 'model' as const,
    aircraft: 1, held: false, distance: 4500, vehicles: ['bike' as const] };
  expect(chooseDelivery(input).mode).toBe('drone');
  expect(chooseDelivery({ ...input, held: true })).toMatchObject({ mode: 'bike', source: 'model', eta_range_min: [4,12] });
  expect(chooseDelivery({ ...input, aircraft: 0, vehicles: ['walker'] }).mode).toBe('walk');
  expect(chooseDelivery({ ...input, aircraft: 0, vehicles: [] }).queued).toBe(true);
});

it('checks Ahmedabad hours, overnight shifts and inactive demo hubs', () => {
  const time = (hour: number) => new Date(Date.UTC(2026,0,1,hour));
  const hub = { isActive: true, openingTime: time(8), closingTime: time(22) };
  expect(hubOpen(hub,time(3))).toBe(true);
  expect(hubOpen(hub,time(17))).toBe(false);
  expect(hubOpen({ ...hub, openingTime: time(22), closingTime: time(8) },time(23))).toBe(true);
  expect(hubOpen({ ...hub, isActive: false },time(3),true)).toBe(false);
});
