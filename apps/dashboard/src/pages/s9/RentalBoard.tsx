// S9-FE-11 · S9x-12: every unit on one timeline, and damage decided by a second person.
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/auth';
import { pill, Status } from '../s8/ui';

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
const addDays = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
const between = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400_000);
const day = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const BEFORE = 12, DAYS = 35;
const fileUrl = (url: string) => (url.startsWith('/api/') ? `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'}${url}` : url);

const LOOK: Record<string, string> = {
  customer: 'bg-d-muted text-d-bg', finished: 'bg-d-line text-d-text', booked: 'border border-d-text', held: 'border border-dashed border-d-link',
  repair: 'border border-d-packing text-d-packing',
};
const look = (b: Unit['blocks'][number]) => b.kind === 'repair' ? 'repair'
  : b.status === 'reserved' ? 'held' : b.status === 'paid' ? 'booked'
  : ['closed', 'settled'].includes(b.status ?? '') ? 'finished' : 'customer';

function DamageCase({ d, done }: { d: Damage; done: () => void }) {
  const [amount, setAmount] = useState(String((d.damage?.amount ?? d.suggestion?.amount ?? 0) / 100 || ''));
  const [reason, setReason] = useState(d.damage?.reason ?? d.suggestion?.note ?? '');
  const decide = useMutation({
    mutationFn: (body: object) => api.request(`/api/v1/ops/rentals/${d.id}/damage-decision`, { method: 'POST', body }),
    onSuccess: done,
  });
  const keep = Math.min(d.money.deposit, d.damage?.amount ?? (Math.round(Number(amount) * 100) || 0));
  const rental = d.money.rent + d.money.delivery + d.money.pickup;
  return (
    <article className="border-t border-d-line pt-4">
      <h2 className="font-head text-[22px] font-semibold">{d.tag} came back {d.status === 'lost_review' ? 'missing' : 'damaged'}</h2>
      <p className="text-sm text-d-muted">{d.item.name}, booking {d.id}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(['out', 'in'] as const).map((stage) => {
          const photo = d.photos.filter((p) => p.stage === stage).at(-1);
          return (
            <figure key={stage} className="text-sm">
              {photo ? <img src={fileUrl(photo.url)} alt={`${d.tag} ${stage === 'out' ? 'before' : 'after'} the rental`} className="aspect-square w-full rounded-lg object-cover" />
                : <div className="flex aspect-square items-center justify-center rounded-lg bg-d-raised text-d-muted">No photo</div>}
              <figcaption>{stage === 'out' ? 'Before' : 'After'}{photo ? `, ${day(photo.at.slice(0, 10))}` : ''}</figcaption>
            </figure>
          );
        })}
      </div>
      <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 text-sm">
        <dt>Customer paid</dt><dd>{rupees(d.money.paid)}</dd>
        <dt className="text-d-muted">Rental cost</dt><dd className="text-d-muted">{rupees(rental)}</dd>
        <dt>Repair, never above the {rupees(d.money.deposit)} deposit</dt><dd>{rupees(keep)}</dd>
        <dt className="text-d-ready">Goes back to the customer</dt><dd className="text-d-ready">{rupees(Math.max(0, d.money.deposit - d.money.late_fee - keep))}</dd>
      </dl>
      {d.damage?.decision ? (
        <div className="mt-3 text-sm">
          <p className="font-semibold">{d.damage.decided_by} decided this: {d.damage.reason}</p>
          {d.damage.reply_by && <p>Customer can reply until {new Date(d.damage.reply_by).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}. We keep nothing before then.</p>}
          {d.damage.reply?.agree === false && <p className="text-d-packing">They disagree: {d.damage.reply.message}</p>}
        </div>
      ) : null}
      {(!d.damage?.decision || d.damage.reply?.agree === false) && (
        <div className="mt-3 space-y-2">
          <label className="block text-sm">Amount to keep (₹)
            <input inputMode="numeric" className="mt-1 h-12 w-full rounded-lg border border-d-line bg-d-raised px-2.5" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <label className="block text-sm">Reason
            <input className="mt-1 h-12 w-full rounded-lg border border-d-line bg-d-raised px-2.5" value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className="flex gap-2">
            <button type="button" className="min-h-12 rounded-full bg-accent px-5 font-semibold text-ink" disabled={decide.isPending || !(Number(amount) > 0) || !reason.trim()}
              onClick={() => decide.mutate({ decision: d.status === 'lost_review' ? 'replace' : 'repair', amount: Math.round(Number(amount) * 100), reason: reason.trim() })}>Approve charge</button>
            <button type="button" className={`${pill} min-h-12`} disabled={decide.isPending} onClick={() => decide.mutate({ decision: 'normal_wear' })}>Normal wear, keep nothing</button>
          </div>
        </div>
      )}
      {decide.error && <p role="alert" className="mt-2 text-sm text-d-errorText">{(decide.error as Error).message}</p>}
      <p className="mt-2 text-xs text-d-muted">Normal wear is always free.</p>
    </article>
  );
}

export function RentalBoard() {
  const qc = useQueryClient();
  // The server says what "today" is; the first call only needs a wide enough window.
  const [from] = useState(() => addDays(new Date().toISOString().slice(0, 10), -BEFORE));
  const q = useQuery({ queryKey: ['rentals', from], queryFn: () => api.get<Board>(`/api/v1/ops/rentals?from=${from}&to=${addDays(from, DAYS - 1)}`), refetchInterval: 30000 });
  const [picked, setPicked] = useState<{ booking: string; unit: Unit } | null>(null);
  const [target, setTarget] = useState('');
  const move = useMutation({
    mutationFn: () => api.request(`/api/v1/ops/rentals/${picked!.booking}/move`, { method: 'POST', body: { tag: target } }),
    onSuccess: () => { setPicked(null); setTarget(''); void qc.invalidateQueries({ queryKey: ['rentals'] }); },
  });
  const units = q.data?.units ?? [];
  const late = units.filter((u) => u.late);
  const dates = Array.from({ length: DAYS }, (_, i) => addDays(from, i));
  const col = (d: string) => Math.min(DAYS, Math.max(0, between(from, d)));

  return (
    <div className="grid min-h-full gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="min-w-0">
        <h1 className="font-head text-xl font-bold">Rentals <span className="text-xs font-normal text-d-muted">Simulated data</span></h1>
        {q.data && <p className="font-head text-[28px] font-semibold">{late.length ? `${late.length === 1 ? late[0].tag + ' is' : late.length + ' units are'} late` : 'Nothing is late'}</p>}
        <p className="text-sm text-d-muted">Filled: with a customer. Dark: finished. Outline: booked. Dashed: held, not paid. Amber: repair.</p>
        <Status loading={q.isLoading} error={q.error} retry={() => void q.refetch()} />
        {q.data && !units.length && <p className="py-6 text-d-muted">No rental units yet.</p>}
        <div className="mt-3 overflow-x-auto">
          <div className="min-w-[900px]">
            <div className="flex pl-20 text-xs text-d-muted" aria-hidden="true">
              {dates.map((d) => <span key={d} className={`flex-1 text-center ${d === q.data?.today ? 'font-bold text-d-link' : ''}`}>{d.endsWith('-01') || d === dates[0] ? day(d) : Number(d.slice(8))}</span>)}
            </div>
            {units.map((u) => (
              <div key={u.tag} className="flex items-center border-t border-d-rowLine">
                <span className={`w-20 shrink-0 text-sm font-semibold ${u.late ? 'text-d-errorText' : ''}`}>{u.tag}</span>
                <div className="relative h-10 flex-1">
                  {u.blocks.map((b, i) => {
                    const left = col(b.from), width = col(addDays(b.to, 1)) - left;
                    if (width <= 0) return null;
                    return (
                      <button key={i} type="button" disabled={!b.booking_id || !['reserved', 'paid'].includes(b.status ?? '')}
                        onClick={() => { move.reset(); setPicked({ booking: b.booking_id!, unit: u }); setTarget(''); }}
                        aria-label={`${u.tag}, ${b.booking_id ?? b.kind}, ${day(b.from)} to ${day(b.to)}, ${b.status ?? b.kind}`}
                        className={`absolute top-1.5 h-7 overflow-hidden whitespace-nowrap rounded-md px-1.5 text-left text-xs ${LOOK[look(b)]}`}
                        style={{ left: `${(left / DAYS) * 100}%`, width: `${(width / DAYS) * 100}%` }}>
                        {b.booking_id ?? 'Repair'}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        {picked && (
          <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-d-line bg-d-panel p-4">
            <label className="text-sm">Move {picked.booking} from {picked.unit.tag} to
              <select className="mt-1 block h-12 rounded-lg border border-d-line bg-d-raised px-2.5" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="">Choose a unit</option>
                {units.filter((u) => u.item_id === picked.unit.item_id && u.tag !== picked.unit.tag).map((u) => <option key={u.tag} value={u.tag}>{u.tag} ({u.status})</option>)}
              </select>
            </label>
            <button type="button" className="min-h-12 rounded-full bg-accent px-5 font-semibold text-ink" disabled={!target || move.isPending} onClick={() => move.mutate()}>Move {picked.booking}</button>
            <button type="button" className={`${pill} min-h-12`} onClick={() => setPicked(null)}>Keep as it is</button>
            {move.error && <p role="alert" className="w-full text-sm text-d-errorText">{(move.error as Error).message}</p>}
          </div>
        )}
        <h2 className="mt-6 font-head text-lg font-semibold">By item</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-d-muted"><tr><th>Item</th><th>Rentals</th><th>Days rented</th><th>Profit after both trips</th><th>On time</th></tr></thead>
          <tbody>
            {q.data?.stats.map((s) => (
              <tr key={s.item_id} className="border-t border-d-rowLine">
                <th scope="row" className="py-2">{s.item}</th><td>{s.rentals}</td><td>{s.days_rented}</td><td>{rupees(s.profit_paise)}</td><td>{s.on_time_pct == null ? '' : `${s.on_time_pct}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <aside aria-label="Damage to decide">
        <h2 className="text-sm font-semibold text-d-muted">Damage to decide: {q.data?.damage.length ?? 0}</h2>
        {q.data && !q.data.damage.length && <p className="text-sm text-d-muted">Nothing is waiting.</p>}
        {q.data?.damage.map((d) => <DamageCase key={d.id} d={d} done={() => void qc.invalidateQueries({ queryKey: ['rentals'] })} />)}
      </aside>
    </div>
  );
}
