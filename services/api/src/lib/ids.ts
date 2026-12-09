import { ulid } from 'ulid';

// Prefixed IDs, e.g. newId('ord') -> "ord_01J...". Prefixes: usr, hub, dp, prd,
// ord, drn, rdr, flt, zn, hld, rr, rx, adr (see CLAUDE.md).
export function newId(prefix: string): string {
  return `${prefix}_${ulid()}`;
}

// Money is integer paise (13300 = Rs 133.00). Weight is integer grams.
// Helpers live in packages/shared/format for display.
