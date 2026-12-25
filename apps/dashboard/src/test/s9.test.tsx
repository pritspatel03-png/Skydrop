import { describe, expect, it } from 'vitest';
import { clash, freeFor, headline, type Unit } from '../pages/s9/RentalBoard';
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

describe('S9-FE-11 rental board', () => {
  const block = (booking_id: string, from: string, to: string, ends_cleaning: string, status: string) => ({ kind: 'booking', booking_id, from, to, ends_cleaning, status });
  const unit = (tag: string, late: boolean, blocks: Unit['blocks']): Unit => ({ tag, item_id: 'toolkit', item: 'Hand-tool kit', status: 'ok', late, blocks });
  const late = unit('TK-01', true, [block('a', '2027-02-11', '2027-02-18', '2027-02-19', 'late'), block('b', '2027-02-21', '2027-02-27', '2027-02-28', 'paid')]);
  const free = unit('TK-02', false, [block('c', '2027-02-08', '2027-02-19', '2027-02-20', 'closed')]);
  const busy = unit('TK-03', false, [block('d', '2027-02-28', '2027-03-04', '2027-03-05', 'paid')]);

  it('names the late unit that is booked again and offers only a unit that is free and clean', () => {
    const units = [late, free, busy];
    expect(headline(units, '2027-02-20')).toBe('TK-01 is 2 days late and booked again tomorrow');
    const c = clash(units, '2027-02-20')!;
    expect(c.block.booking_id).toBe('b');
    expect(freeFor(units, c.unit, c.block).map((u) => u.tag)).toEqual(['TK-02']);
  });
  it('says so when nothing is late', () => {
    expect(headline([free, busy], '2027-02-20')).toBe('Nothing is late');
    expect(clash([free, busy], '2027-02-20')).toBeUndefined();
  });
});
