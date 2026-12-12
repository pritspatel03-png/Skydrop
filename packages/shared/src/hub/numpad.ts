// S3-UI-01 NumPad input rules: one dot, max 2 decimals, max 9.99 kg.
export const MAX_KG = 9.99;

/** Apply one keypad key ('0'-'9', '.', or 'back') to the current string. */
export function applyNumKey(cur: string, key: string): string {
  if (key === 'back') return cur.slice(0, -1);
  if (key === '.') {
    if (cur.includes('.')) return cur; // only one dot
    return cur === '' ? '0.' : cur + '.';
  }
  if (!/^[0-9]$/.test(key)) return cur;
  const dot = cur.indexOf('.');
  if (dot >= 0 && cur.length - dot - 1 >= 2) return cur; // max 2 decimals
  const next = cur === '0' ? key : cur + key; // no leading zero (0 + 5 -> 5, but 0. stays)
  if (parseFloat(next) > MAX_KG) return cur; // cap at 9.99 kg
  return next;
}

export const parseKg = (s: string): number => (s === '' || s === '.' ? 0 : parseFloat(s));
