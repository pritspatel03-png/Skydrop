import type { Request } from 'express';

export type Lang = 'en' | 'gu' | 'hi';

// First supported language from Accept-Language; English otherwise.
export function langFrom(req: Request): Lang {
  const h = (req.header('accept-language') ?? '').toLowerCase();
  if (h.startsWith('gu')) return 'gu';
  if (h.startsWith('hi')) return 'hi';
  return 'en';
}
