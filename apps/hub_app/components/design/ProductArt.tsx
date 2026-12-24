// The API has no product pictures for the hub: pick the drawing that matches the name.
import { Art } from '@skydrop/ui-native/src/art';

const KINDS = [
  [/syrup|linctus/i, 'syrup-carton'],
  [/antacid|gel|suspension|bottle|drops/i, 'antacid-bottle'],
  [/sachet|ors|powder/i, 'sachet'],
  [/tablet|capsule|\bmg\b/i, 'tablet-strip-15'],
  [/pen|insulin|injection/i, 'injection-pen'],
  [/bandage|dressing|gauze/i, 'bandages'],
  [/water/i, 'water-bottle'],
] as const;

export function ProductArt({ name, size }: { name: string; size: number }) {
  return <Art name={KINDS.find(([re]) => re.test(name))?.[1] ?? 'medicine-carton'} width={size} />;
}
