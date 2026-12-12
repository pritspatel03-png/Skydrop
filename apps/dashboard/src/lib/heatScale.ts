// S3-UI-01 heat colour scale (O02 legend): intensity 0-1 -> cool→hot ramp.
// Shared by HexDemandMap, HeatGrid and the hour legend so every heat view matches.
const STOPS: [number, [number, number, number]][] = [
  [0.0, [24, 38, 59]], // d.raised (coldest / no demand)
  [0.25, [30, 107, 240]], // sky
  [0.5, [61, 214, 140]], // leaf
  [0.75, [255, 194, 77]], // amber
  [1.0, [255, 107, 110]], // rose (hottest)
];

const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);

/** CSS rgb() colour for an intensity in [0, 1]. */
export function heatColor(intensity: number): string {
  const t = clamp01(Number.isFinite(intensity) ? intensity : 0);
  let i = 0;
  while (i < STOPS.length - 1 && t > STOPS[i + 1][0]) i++;
  const [t0, c0] = STOPS[i];
  const [t1, c1] = STOPS[Math.min(i + 1, STOPS.length - 1)];
  const f = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * f);
  return `rgb(${mix(c0[0], c1[0])}, ${mix(c0[1], c1[1])}, ${mix(c0[2], c1[2])})`;
}

/** deck.gl wants [r,g,b,a] 0-255. */
export function heatColorRGBA(intensity: number, alpha = 180): [number, number, number, number] {
  const m = heatColor(intensity).match(/\d+/g)!;
  return [Number(m[0]), Number(m[1]), Number(m[2]), alpha];
}

export const heatColorForOrders = (orders: number, maxOrders = 40): string => heatColor(orders / maxOrders);
