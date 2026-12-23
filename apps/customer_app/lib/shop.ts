// How a product from the API reads in the RC designs.
import { formatGrams, formatPaise } from '@skydrop/shared';
import type { ArtName } from '@skydrop/shared/art';
import type { ProductListItem } from './catalog';
import type { ShopItem } from '../components/design/RC03';

export const rupees = (paise: number) => formatPaise(paise).replace('Rs ', '₹');

/** A generic pack drawing by form. It never identifies a medicine; the name stands beside it. */
export function packArt(
  p: Pick<ProductListItem, 'name' | 'pack_size' | 'needs_prescription'>,
): ArtName {
  const s = `${p.name} ${p.pack_size ?? ''}`.toLowerCase();
  if (p.needs_prescription) return 'prescription-page';
  if (/bandage|plaster|gauze/.test(s)) return 'bandages';
  if (/baby|diaper|wipes/.test(s)) return 'baby-care';
  if (/water/.test(s)) return 'water-bottle';
  if (/syrup|\bml\b|\d ?ml|liquid|drops/.test(s)) return 'syrup-carton';
  if (/tablet|capsule/.test(s))
    return /\b(1[5-9]|[2-9]\d)\s*(tablet|capsule)/.test(s) ? 'tablet-strip-15' : 'strip';
  if (/sachet|ors/.test(s)) return 'sachet';
  return 'medicine-carton';
}

export function toShopItem(p: ProductListItem): ShopItem {
  return {
    id: p.id,
    name: p.name,
    art: packArt(p),
    pack: [p.pack_size, p.weight_g ? formatGrams(p.weight_g) : null].filter(Boolean).join(', '),
    price: rupees(p.price_paise),
    mrp: p.mrp_paise > p.price_paise ? rupees(p.mrp_paise) : undefined,
    out: !p.in_stock,
    rx: p.needs_prescription,
  };
}
