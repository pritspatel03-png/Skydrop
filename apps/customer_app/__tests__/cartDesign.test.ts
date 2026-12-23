import { cartMood, kg, takeOut } from '../lib/cartDesign';
import type { Quote } from '../lib/catalog';

const line = (product_id: string, qty: number, weight_g: number) => ({
  product_id,
  name: product_id,
  qty,
  weight_g,
  unit_price_paise: 100,
  line_total_paise: 100 * qty,
  available_qty: 9,
  ok: true,
  issue: null,
});
const quote = (lines: ReturnType<typeof line>[], over: Partial<Quote> = {}) =>
  ({
    lines,
    total_weight_g: lines.reduce((n, l) => n + l.weight_g, 0),
    payload_limit_g: 2500,
    blocking_reasons: [],
    estimate: {},
    ...over,
  }) as unknown as Quote;

it('takes out as few of the heaviest item as it needs', () => {
  const q = quote([line('water', 3, 3120), line('ors', 5, 215)]);
  expect(takeOut(q)).toMatchObject({ productId: 'water', remove: 1, newWeight: 2295 });
  expect(cartMood(q)).toBe('heavy');
  expect(kg(2295)).toBe('2.3 kg');
});

it('suggests nothing when under the limit or when one item cannot fix it', () => {
  expect(takeOut(quote([line('ors', 5, 215)]))).toBeNull();
  expect(takeOut(quote([line('a', 1, 2000), line('b', 1, 1900), line('c', 1, 1900)]))).toBeNull();
});

it('puts wind before weight', () => {
  expect(cartMood(quote([line('water', 3, 3120)], { blocking_reasons: ['WEATHER_HOLD'] }))).toBe(
    'wind',
  );
});
