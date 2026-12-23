// What the RC-04 cart shows for a quote. Plain arithmetic on the quote; nothing is assumed.
import type { Quote } from './catalog';

export type CartMood = 'cart' | 'heavy' | 'wind';

export function cartMood(quote?: Quote): CartMood {
  if (!quote) return 'cart';
  if (
    quote.estimate.kite_message ||
    quote.blocking_reasons.some((r) => r === 'WEATHER_HOLD' || r === 'KITE_MODE')
  )
    return 'wind';
  return quote.total_weight_g > quote.payload_limit_g ? 'heavy' : 'cart';
}

/** Fewest units of the heaviest item to take out to get under the limit, or null if that cannot do it. */
export function takeOut(
  quote: Quote,
): { productId: string; name: string; qty: number; remove: number; newWeight: number } | null {
  const over = quote.total_weight_g - quote.payload_limit_g;
  // A line's weight_g is the whole line.
  const heaviest = [...quote.lines].sort((a, b) => b.weight_g / b.qty - a.weight_g / a.qty)[0];
  if (over <= 0 || !heaviest) return null;
  const unit = heaviest.weight_g / heaviest.qty;
  const remove = Math.ceil(over / unit);
  if (remove > heaviest.qty) return null;
  return {
    productId: heaviest.product_id,
    name: heaviest.name,
    qty: heaviest.qty,
    remove,
    newWeight: quote.total_weight_g - remove * unit,
  };
}

export const kg = (grams: number) => `${Number((grams / 1000).toFixed(1))} kg`;
