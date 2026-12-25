// S7-BE-02 · S7x-06: kite season hours, the pads that keep drones, and what customers read.
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { hhmm, KiteView, type KiteDay } from '../components/design/S7x06';
import { api, useAuth } from '../lib/auth';
import { getNearbyDropPoints } from '../lib/ops';

type Kite = {
  enabled: boolean;
  date_from: string;
  date_to: string;
  blocked_hours: { from: string; to: string }[];
  allowed_drop_point_ids: string[];
  message: string;
  version: number;
  updated_at?: string | null;
  active_now: boolean;
  blocked_until: string | null;
  moved_to_bike_today: number;
  waiting_for_battery: number;
};

const EDITED = ['enabled', 'date_from', 'date_to', 'blocked_hours', 'allowed_drop_point_ids', 'message'] as const;
const hour = (t: string) => Number(t.slice(0, 2)) + Number(t.slice(3, 5)) / 60;
/** Date and hour in India, where the rule is checked. */
const india = () => {
  const iso = new Date(Date.now() + 330 * 60000).toISOString();
  return { date: iso.slice(0, 10), at: hour(iso.slice(11, 16)), time: iso.slice(11, 16) };
};
const day = (date: string, options: Intl.DateTimeFormatOptions) => new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
const LONG: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
const DAY = 86400000;
const MOST = 8;

/** The season's days. A long season shows the eight days around today. */
export function seasonDays(from: string, to: string, today: string): KiteDay[] {
  const start = Date.parse(from);
  const count = Math.round((Date.parse(to) - start) / DAY) + 1;
  if (!(count > 0)) return [];
  const first = Math.max(0, Math.min(count - MOST, Math.round((Date.parse(today) - start) / DAY) - 3));
  return Array.from({ length: Math.min(count, MOST) }, (_, i) => {
    const date = new Date(start + (first + i) * DAY).toISOString().slice(0, 10);
    return {
      label: day(date, { weekday: 'short', day: 'numeric' }).replace(',', ''),
      when: date < today ? 'past' : date === today ? 'today' : 'next',
      tag: date.endsWith('-01-14') ? 'Uttarayan' : undefined,
    };
  });
}

export function KiteMode({ onBack }: { onBack: () => void }) {
  const client = useQueryClient();
  const admin = useAuth((s) => s.user?.role) === 'admin';
  const kite = useQuery({
    queryKey: ['kite'],
    queryFn: () => api.get<Kite>('/api/v1/ops/settings/kite-mode'),
    refetchInterval: 15000,
  });
  const drops = useQuery({ queryKey: ['drop-points', 'kite'], queryFn: () => getNearbyDropPoints(23.03, 72.55, 10) });
  const [draft, setDraft] = useState<Kite | null>(null);
  const [typing, setTyping] = useState(false);
  // Reload the form only when the saved version changes, so polling never wipes edits.
  useEffect(() => {
    if (kite.data) setDraft(kite.data);
  }, [kite.data?.version]);
  const save = useMutation({
    mutationFn: (d: Kite) => api.request<Kite>('/api/v1/ops/settings/kite-mode', { method: 'PUT', body: Object.fromEntries(EDITED.map((k) => [k, d[k]])) }),
    onSuccess: () => client.invalidateQueries(),
  });

  const back = (
    <button type="button" className="lk" onClick={onBack}>
      Back to fleet
    </button>
  );
  if (!draft || !kite.data)
    return (
      <div className="op" style={{ padding: '18px 24px' }}>
        {back}
        <h1 className="j" style={{ marginTop: 14, fontSize: 32, lineHeight: '40px', fontWeight: 600 }}>
          {kite.isError ? 'The kite season settings could not be loaded' : 'Loading kite season…'}
        </h1>
        {kite.isError && (
          <button role="alert" className="lk" style={{ marginTop: 10, fontSize: 15 }} onClick={() => void kite.refetch()}>
            Try again
          </button>
        )}
      </div>
    );

  const live = kite.data;
  const set = (patch: Partial<Kite>) => {
    save.reset();
    setDraft({ ...draft, ...patch });
  };
  const setHour = (i: number, key: 'from' | 'to', value: string) =>
    set({ blocked_hours: draft.blocked_hours.map((h, n) => (n === i ? { ...h, [key]: value } : h)) });
  const changed = EDITED.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(live[k]));
  const now = india();
  const left = live.blocked_until ? Math.max(0, Math.round((hour(live.blocked_until) - now.at) * 60)) : 0;
  const allowed = draft.allowed_drop_point_ids.length;
  const pads = (n: number) => `${n} ${n === 1 ? 'pad' : 'pads'}`;
  const kept = live.allowed_drop_point_ids.length;
  const hoursText = draft.blocked_hours.map((h) => `${h.from} to ${h.to}`).join(' and ');
  const rest = live.blocked_until ?? draft.blocked_hours[0]?.to;

  return (
    <KiteView
      back={back}
      dates={`${day(draft.date_from, draft.date_from.slice(0, 4) === draft.date_to.slice(0, 4) ? { day: 'numeric', month: 'long' } : LONG)} to ${day(draft.date_to, LONG)}`}
      on={draft.enabled}
      locked={!admin}
      onSwitch={() => set({ enabled: !draft.enabled })}
      onHours={() => setTyping(!typing)}
      typed={
        typing && (
          <fieldset disabled={!admin} className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              {(['date_from', 'date_to'] as const).map((k) => (
                <label key={k} className="air-field">
                  <span className="dm" style={{ fontSize: 12 }}>{k === 'date_from' ? 'First day' : 'Last day'}</span>
                  <input type="date" required value={draft[k]} onChange={(e) => e.target.value && set({ [k]: e.target.value })} />
                </label>
              ))}
            </div>
            {draft.blocked_hours.map((h, i) => (
              <div key={i} className="grid items-end gap-3" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
                {(['from', 'to'] as const).map((k) => (
                  <label key={k} className="air-field">
                    <span className="dm" style={{ fontSize: 12 }}>{k === 'from' ? 'Drones stop' : 'Drones start'}</span>
                    <input type="time" required value={h[k]} onChange={(e) => e.target.value && setHour(i, k, e.target.value)} />
                  </label>
                ))}
                <button type="button" className="lk" style={{ height: 36 }} onClick={() => set({ blocked_hours: draft.blocked_hours.filter((_, n) => n !== i) })}>
                  Remove
                </button>
              </div>
            ))}
            {draft.blocked_hours.length < 4 && (
              <button type="button" className="lk text-left" style={{ height: 32 }} onClick={() => set({ blocked_hours: [...draft.blocked_hours, { from: '07:00', to: '19:30' }] })}>
                Add hours
              </button>
            )}
          </fieldset>
        )
      }
      days={seasonDays(draft.date_from, draft.date_to, now.date)}
      hours={draft.blocked_hours.map((h) => ({ from: hour(h.from), to: hour(h.to) }))}
      now={{ at: now.at, label: now.time + ' now' }}
      onDrag={(i, edge, at) => {
        const h = draft.blocked_hours[i];
        const value = edge === 'from' ? Math.max(0, Math.min(at, hour(h.to) - 0.5)) : Math.min(23.5, Math.max(at, hour(h.from) + 0.5));
        if (hhmm(value) !== h[edge]) setHour(i, edge, hhmm(value));
      }}
      pads={{
        title: allowed ? `${pads(allowed)} may still get drones` : 'No pad gets drones in these hours',
        text: 'Allow only pads with a short, safe route.',
        rows: (drops.data?.items ?? []).map((d) => ({ id: d.id, name: d.name, on: draft.allowed_drop_point_ids.includes(d.id) })),
        note: drops.isPending ? (
          <p className="dm">Loading the pads…</p>
        ) : drops.isError ? (
          <button role="alert" className="lk" onClick={() => void drops.refetch()}>
            The pads could not be loaded. Try again
          </button>
        ) : !drops.data.items.length ? (
          <p className="dm">There are no drop points yet.</p>
        ) : undefined,
        onPick: (id, on) => set({ allowed_drop_point_ids: on ? [...draft.allowed_drop_point_ids, id] : draft.allowed_drop_point_ids.filter((x) => x !== id) }),
      }}
      saved={
        save.error ? (
          <span role="alert" className="bad">
            {save.error.message}
          </span>
        ) : (
          <span role="status">
            {admin ? `Saved version ${live.version}` + (live.updated_at ? ', ' + new Date(live.updated_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '') : 'Only an admin can change this.'}
          </span>
        )
      }
      actions={
        admin && (
          <>
            <button type="button" className="ob" style={{ width: 120, height: 40 }} disabled={!changed || save.isPending} onClick={() => set(live)}>
              Discard
            </button>
            <button type="button" className="mb" style={{ width: 148 }} disabled={!changed || !draft.message.trim() || save.isPending} onClick={() => save.mutate(draft)}>
              {save.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </>
        )
      }
      status={{
        label: live.active_now ? 'Until drones can fly again' : 'Right now',
        figure: live.active_now ? (left >= 60 ? `${Math.floor(left / 60)} h ` : '') + `${left % 60} min` : 'Drones fly',
        text: live.active_now
          ? `Until ${live.blocked_until} ${kept ? `only ${pads(kept)} ${kept === 1 ? 'gets' : 'get'} drones.` : 'no pad gets drones.'}`
          : live.enabled
            ? 'Kite season is on, but these are not paused hours.'
            : 'Kite season is off.',
        rows: [
          ['Orders moved to bikes today', String(live.moved_to_bike_today)],
          ['Orders waiting for a charged drone', String(live.waiting_for_battery)],
          ['Paused each day', hoursText || 'no hours'],
        ],
      }}
      message={draft.message}
      onMessage={(message) => set({ message })}
      phone={{ title: rest ? `Drones rest until ${rest}` : 'Drones fly all day', drone: rest ? ['Drone', `after ${rest}`] : undefined }}
    />
  );
}
