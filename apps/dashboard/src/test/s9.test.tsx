import { describe, expect, it } from 'vitest';
import { byStall, open, span, type SosRow } from '../pages/s9/SosBoard';

const row = (id: string, progress: string, status = 'preparing') => ({ id, progress_at: progress, status }) as SosRow;

describe('S9-FE-07 SOS board', () => {
  it('AC2 a request without progress moves to the top', () => {
    const rows = [row('new', '2027-02-20T06:12:00Z'), row('stuck', '2027-02-20T06:10:00Z')];
    expect(byStall(rows).map((r) => r.id)).toEqual(['stuck', 'new']);
    expect(span(96_000)).toBe('1 min 36 s');
  });
  it('closed and cancelled requests are not open', () => {
    expect([row('a', '', 'closed'), row('b', '', 'cannot_deliver'), row('c', '', 'received')].filter(open).map((r) => r.id)).toEqual(['c']);
  });
});
