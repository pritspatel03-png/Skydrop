import { describe, it, expect } from 'vitest';
import { heatColor, heatColorRGBA, heatColorForOrders } from '../lib/heatScale';

describe('S3-UI-01 HeatGrid colour scale', () => {
  it('maps the ends of the scale to distinct colours', () => {
    expect(heatColor(0)).toBe('rgb(24, 38, 59)');
    expect(heatColor(1)).toBe('rgb(255, 107, 110)');
    expect(heatColor(0)).not.toBe(heatColor(1));
  });
  it('clamps out-of-range and non-finite inputs', () => {
    expect(heatColor(-5)).toBe(heatColor(0));
    expect(heatColor(9)).toBe(heatColor(1));
    expect(heatColor(NaN)).toBe(heatColor(0));
  });
  it('interpolates between stops (mid is neither endpoint)', () => {
    const mid = heatColor(0.5);
    expect(mid).toBe('rgb(61, 214, 140)');
    expect(mid).not.toBe(heatColor(0));
    expect(mid).not.toBe(heatColor(1));
  });
  it('returns rgba for deck.gl with the given alpha', () => {
    expect(heatColorRGBA(0, 200)).toEqual([24, 38, 59, 200]);
  });
  it('scales orders against the legend max (40/h)', () => {
    expect(heatColorForOrders(40)).toBe(heatColor(1));
    expect(heatColorForOrders(0)).toBe(heatColor(0));
  });
});
