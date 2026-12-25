// S9-FE-11 · S9x-12: every unit on one timeline, and damage decided by a second person.
import { useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/auth';
import { addDays, between, DamageView, Decided, RentalView, type RentalBar } from '../../components/design/S9x12';
import { Status } from '../s8/ui';

export interface Unit { tag: string; item_id: string; item: string; status: string; late: boolean; blocks: { kind: string; booking_id: string | null; from: string; to: string; ends_cleaning: string; status: string | null }[] }
interface Damage {
  id: string; item: { name: string }; tag: string; status: string; from: string; to: string;
  money: { paid: number; rent: number; delivery: number; pickup: number; deposit: number; late_fee: number };
  damage: { decision: string | null; amount: number | null; reason: string | null; decided_by: string | null; reply_by: string | null; reply: { agree: boolean | null; message?: string | null } | null } | null;
  suggestion: { amount?: number; note?: string } | null; photos: { stage: string; at: string; url: string }[];
}
export interface Board {
  today: string; units: Unit[]; damage: Damage[];
  stats: { item_id: string; item: string; days_rented: number; rentals: number; profit_paise: number; on_time_pct: number | null }[];
}

export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;
const day = (d: string, o: Intl.DateTimeFormatOptions = {}) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...o, timeZone: 'UTC' }).replace(',', '');
const BEFORE = 12, DAYS = 35;
const fileUrl = (url: string) => (url.startsWith('/api/') ? `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'}${url}` : url);
const GROUPS: Record<string, string> = { bp: 'Health at home', crutches: 'Health at home', calculator: 'Study and tech', projector: 'Study and tech', toolkit: 'Tools and trips', tent2: 'Tools and trips' };

type Block = Unit['blocks'][number];
const look = (b: Block) => b.kind === 'repair' ? 'repair' as const
  : b.status === 'reserved' ? 'held' as const : b.status === 'paid' ? 'booked' as const
  : ['closed', 'settled', 'damage_review', 'lost_review'].includes(b.status ?? '') ? 'finished' as const : 'customer' as const;
const movable = (b: Block) => Boolean(b.booking_id) && ['reserved', 'paid'].includes(b.status ?? '');

/** Units of the same item with no block between the first day and the end of cleaning. */
export const freeFor = (units: Unit[], unit: Unit, b: Block) =>
  units.filter((u) => u.item_id === unit.item_id && u.tag !== unit.tag && !u.late && !['retired', 'repair'].includes(u.status) && u.blocks.every((x) => x.ends_cleaning < b.from || x.from > b.ends_cleaning));

/** A late unit that is booked again before it can come back and be cleaned. */
export function clash(units: Unit[], today: string) {
  for (const unit of units.filter((u) => u.late)) {
    const next = unit.blocks.filter((b) => movable(b) && b.from >= today).sort((a, b) => a.from.localeCompare(b.from))[0];
    if (next && between(today, next.from) <= 1) return { unit, block: next };
  }
}

export function headline(units: Unit[], today: string) {
  const late = units.filter((u) => u.late);
  if (!late.length) return 'Nothing is late';
  const c = clash(units, today);
  const unit = c?.unit ?? late[0];
  const due = unit.blocks.filter((b) => look(b) === 'customer' && b.to < today).sort((a, b) => b.to.localeCompare(a.to))[0];
  const days = due ? between(due.to, today) : 0;
  const one = `${unit.tag} is ${days ? `${days} ${days === 1 ? 'day' : 'days'} ` : ''}late`;
  return (late.length > 1 ? `${late.length} units are late. ` : '') + one + (c ? ` and booked again ${c.block.from === today ? 'today' : 'tomorrow'}` : '');
}

function DamageCase({ d, done, children }: { d: Damage; done: () => void; children?: ReactNode }) {
  const [amount, setAmount] = useState(String((d.damage?.amount ?? d.suggestion?.amount ?? 0) / 100 || ''));
  const [reason, setReason] = useState(d.damage?.reason ?? d.suggestion?.note ?? '');
  const decide = useMutation({
    mutationFn: (body: object) => api.request(`/api/v1/ops/rentals/${d.id}/damage-decision`, { method: 'POST', body }),
    onSuccess: done,
  });
  const lost = d.status === 'lost_review';
  const keep = Math.min(d.money.deposit, d.damage?.amount ?? (Math.round(Number(amount) * 100) || 0));
  const rental = d.money.rent + d.money.delivery + d.money.pickup;
  const back = Math.max(0, d.money.deposit - d.money.late_fee - keep);
  const n = between(d.from, d.to);
  return (
    <DamageView
      title={`${d.tag} came back ${lost ? 'missing' : 'damaged'}`}
      line={`${d.item.name}, booking ${d.id}, ${n} ${n === 1 ? 'day' : 'days'}`}
      photos={(['out', 'in'] as const).map((stage) => {
        const photo = d.photos.filter((p) => p.stage === stage).at(-1);
        return {
          caption: `${stage === 'out' ? 'Before' : 'Now'}${photo ? `, ${day(photo.at.slice(0, 10))}` : ''}`,
          picture: photo ? <img src={fileUrl(photo.url)} alt={`${d.tag} ${stage === 'out' ? 'before' : 'after'} the rental`} className="h-full w-full object-cover" /> : 'No photo',
        };
      })}
      keepLabel={lost ? 'We keep for a new one' : 'We keep for the repair'}
      keep={rupees(keep)}
      split={[rental + d.money.late_fee, keep, back]}
      rows={[
        { label: 'Customer paid', value: rupees(d.money.paid) },
        { label: 'Rental cost', value: rupees(rental), look: 'dim' },
        ...(d.money.late_fee ? [{ label: 'Late fee', value: rupees(d.money.late_fee), look: 'dim' as const }] : []),
        { label: `${lost ? 'New one' : 'Repair'}, never above the ${rupees(d.money.deposit)} deposit`, value: rupees(keep) },
        { label: 'Goes back to the customer', value: rupees(back), look: 'good' },
      ]}
    >
      {d.damage?.decision && (
        <Decided
          who={d.damage.decided_by ?? 'A supervisor'}
          text={d.damage.reason ?? ''}
          until={d.damage.reply_by && new Date(d.damage.reply_by).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).replace(',', '')}
          note={d.damage.reply_by ? 'We keep nothing before then.' : undefined}
        >
          {d.damage.reply?.agree === false && <p style={{ marginTop: 12, color: '#FFC24D' }}>They disagree: {d.damage.reply.message}</p>}
        </Decided>
      )}
      {(!d.damage?.decision || d.damage.reply?.agree === false) && (
        <div className="rent-form">
          <label>Amount to keep (₹)
            <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <label>Reason
            <input value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <button type="button" className="mb w-full" style={{ height: 48, fontSize: 15 }} disabled={decide.isPending || !(Number(amount) > 0) || !reason.trim()}
            onClick={() => decide.mutate({ decision: lost ? 'replace' : 'repair', amount: Math.round(Number(amount) * 100), reason: reason.trim() })}>Approve charge</button>
          <button type="button" className="ob w-full" style={{ height: 44 }} disabled={decide.isPending} onClick={() => decide.mutate({ decision: 'normal_wear' })}>Normal wear, keep nothing</button>
        </div>
      )}
      {decide.error && <p role="alert" className="bad" style={{ marginTop: 8 }}>{(decide.error as Error).message}</p>}
      <p className="dm" style={{ marginTop: 14, fontSize: 13, lineHeight: '19px' }}>Normal wear is always free.</p>
      {children}
    </DamageView>
  );
}

export function RentalBoard() {
  const qc = useQueryClient();
  // The server says what "today" is; the first call only needs a wide enough window.
  const [from] = useState(() => addDays(new Date().toISOString().slice(0, 10), -BEFORE));
  const q = useQuery({ queryKey: ['rentals', from], queryFn: () => api.get<Board>(`/api/v1/ops/rentals?from=${from}&to=${addDays(from, DAYS - 1)}`), refetchInterval: 30000 });
  const [picked, setPicked] = useState<{ unit: Unit; block: Block } | null>(null);
  const [target, setTarget] = useState('');
  const [caseAt, setCaseAt] = useState(0);
  const move = useMutation({
    mutationFn: (v: { booking: string; tag: string }) => api.request(`/api/v1/ops/rentals/${v.booking}/move`, { method: 'POST', body: { tag: v.tag } }),
    onSuccess: () => { setPicked(null); setTarget(''); void qc.invalidateQueries({ queryKey: ['rentals'] }); },
  });
  const units = q.data?.units ?? [];
  const today = q.data?.today ?? new Date().toISOString().slice(0, 10);
  const now = picked ?? clash(units, today);
  const free = now ? freeFor(units, now.unit, now.block) : [];
  const to = free.find((u) => u.tag === target) ?? free[0];
  const damage = q.data?.damage ?? [];
  const shown = damage[Math.min(caseAt, damage.length - 1)];

  const bars = (u: Unit): RentalBar[] => [
    ...u.blocks.flatMap((b): RentalBar[] => {
      const kind = look(b);
      const wide = between(b.from, b.to) >= 2;
      const late = u.late && kind === 'customer' && b.to < today;
      return [
        {
          look: kind, from: b.from, to: b.to, text: kind === 'repair' ? 'Repair' : wide ? b.booking_id ?? undefined : undefined,
          label: `${u.tag}, ${b.booking_id ?? b.kind}, ${day(b.from)} to ${day(b.to)}, ${kind === 'held' ? 'held, not paid' : kind === 'customer' ? 'with a customer' : kind}`,
          onPick: movable(b) ? () => { move.reset(); setTarget(''); setPicked({ unit: u, block: b }); } : undefined,
        },
        ...(late ? [{ look: 'late' as const, from: addDays(b.to, 1), to: today, text: between(b.to, today) > 2 ? `${between(b.to, today)} days late` : between(b.to, today) > 1 ? 'Late' : undefined, label: `${u.tag} is late` }] : []),
        ...(!late && kind !== 'repair' && b.ends_cleaning > b.to ? [{ look: 'cleaning' as const, from: addDays(b.to, 1), to: b.ends_cleaning, label: 'Cleaning' }] : []),
      ];
    }),
    ...(now && to?.tag === u.tag ? [{ look: 'free' as const, from: now.block.from, to: now.block.to, text: 'Free here' }] : []),
  ];
  const groups = new Map<string, Unit[]>();
  for (const u of [...units].sort((a, b) => a.tag.localeCompare(b.tag))) {
    const g = GROUPS[u.item_id] ?? 'Other';
    groups.set(g, [...(groups.get(g) ?? []), u]);
  }

  return (
    <RentalView
      headline={q.data ? headline(units, today) : q.isLoading ? 'Loading rentals…' : 'Rentals'}
      from={from}
      days={DAYS}
      today={today}
      status={
        <>
          {!!q.error && <Status error={q.error} retry={() => void q.refetch()} />}
          {q.data && !units.length && <p className="dm" style={{ marginTop: 24 }}>No rental units yet.</p>}
        </>
      }
      groups={[...groups].map(([title, list]) => ({ title, units: list.map((u) => ({ tag: u.tag, item: u.item_id, late: u.late, bars: bars(u) })) }))}
      below={
        !!q.data?.stats.length && (
          <section style={{ padding: '24px 41px 24px 24px' }}>
            <h2 className="j" style={{ marginBottom: 8, fontSize: 17, lineHeight: '26px', fontWeight: 600 }}>By item</h2>
            <table className="rent-table n">
              <thead><tr><th>Item</th><th>Rentals</th><th>Days rented</th><th>Profit after both trips</th><th>On time</th></tr></thead>
              <tbody>
                {q.data.stats.map((s) => (
                  <tr key={s.item_id}>
                    <th scope="row">{s.item}</th><td>{s.rentals}</td><td>{s.days_rented}</td><td>{rupees(s.profit_paise)}</td><td>{s.on_time_pct == null ? 'No rentals yet' : `${s.on_time_pct}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )
      }
      footer={
        now && (
          <>
            <div className="min-w-0 flex-1">
              <p style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600 }}>
                {now.block.booking_id} needs a {now.unit.item.toLowerCase()} from {day(now.block.from, { weekday: 'short', month: undefined })} to {day(now.block.to, { weekday: 'short' })}.
              </p>
              <p className="dm" style={{ marginTop: 2, fontSize: 14, lineHeight: '20px' }}>
                {to ? `${to.tag} is free then, with time to clean it. The dates stay the same.` : 'No other unit is free then.'}
              </p>
              {move.error && <p role="alert" className="bad">{(move.error as Error).message}</p>}
            </div>
            {free.length > 1 && (
              <select aria-label="Move to" className="pick" value={to?.tag} onChange={(e) => setTarget(e.target.value)}>
                {free.map((u) => <option key={u.tag} value={u.tag}>{u.tag}</option>)}
              </select>
            )}
            {picked && <button type="button" className="ob" style={{ width: 124, height: 48, fontSize: 14 }} onClick={() => setPicked(null)}>Keep as it is</button>}
            {to && (
              <button type="button" className="mb" style={{ width: 250, height: 48, fontSize: 15 }} disabled={move.isPending} onClick={() => move.mutate({ booking: now.block.booking_id!, tag: to.tag })}>
                Move {now.block.booking_id} to {to.tag}
              </button>
            )}
          </>
        )
      }
      side={
        shown ? (
          <DamageCase key={shown.id + (shown.damage?.decision ?? '')} d={shown} done={() => void qc.invalidateQueries({ queryKey: ['rentals'] })}>
            {damage.length > 1 && (
              <button type="button" className="lk" style={{ height: 36 }} onClick={() => setCaseAt((caseAt + 1) % damage.length)}>
                Next of {damage.length} to decide
              </button>
            )}
          </DamageCase>
        ) : (
          q.data && (
            <>
              <h2 className="j" style={{ fontSize: 22, lineHeight: '29px', fontWeight: 600 }}>No damage to decide</h2>
              <p className="dm" style={{ marginTop: 6 }}>A unit that comes back damaged or missing shows here.</p>
            </>
          )
        )
      }
    />
  );
}
