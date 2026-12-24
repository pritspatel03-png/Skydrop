// The API has no product pictures for the hub: pick the drawing that matches the name.
import { Art, Scene } from '@skydrop/ui-native/src/art';

const KINDS = [
  [/needle/i, 'medicine-carton'],
  [/syrup|linctus/i, 'syrup-carton'],
  [/antacid|gel|suspension|bottle|drops/i, 'antacid-bottle'],
  [/sachet|ors|powder/i, 'sachet'],
  [/tablet|capsule|\bmg\b/i, 'tablet-strip-15'],
  [/pen|insulin|injection/i, 'injection-pen'],
  [/bandage|dressing|gauze/i, 'bandages'],
  [/water/i, 'water-bottle'],
] as const;

// The design's own drawings, with their width and height as a share of the box.
const DRAWN = [
  [/needle/i, 'needles', 0.84, 0.98],
  [/antacid/i, 'bottle', 0.6, 1],
  [/syrup/i, 'syrup', 1, 1],
  [/sachet|\bors\b/i, 'sachet', 1, 1],
  [/\bmg\b/i, 'strips', 1, 1],
] as const;

/** The design drawing for this product from a page's scenes, else the shared one. */
export function StockArt({ name, size, scenes }: { name: string; size: number; scenes: Record<string, string> }) {
  const hit = DRAWN.find(([re, key]) => re.test(name) && scenes[key]);
  if (!hit) return <ProductArt name={name} size={size} />;
  return <Scene xml={scenes[hit[1]]!} width={size * hit[2]} height={size * hit[3]} />;
}

export function ProductArt({ name, size }: { name: string; size: number }) {
  return <Art name={KINDS.find(([re]) => re.test(name))?.[1] ?? 'medicine-carton'} width={size} />;
}
