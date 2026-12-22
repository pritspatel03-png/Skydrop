// S7-BE-02 · S7x-06: kite season card + "Right now".
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, useAuth } from '../lib/auth';
import { getNearbyDropPoints } from '../lib/ops';
import { Empty } from '../components/Scene';

type Kite = {
  enabled: boolean;
  date_from: string;
  date_to: string;
  blocked_hours: { from: string; to: string }[];
  allowed_drop_point_ids: string[];
  message: string;
  version: number;
  active_now: boolean;
  blocked_until: string | null;
  moved_to_bike_today: number;
  waiting_for_battery: number;
};

const field = 'min-h-12 w-full rounded-lg border border-d-line bg-d-raised px-2.5 text-sm';
const label = 'mb-1 block text-xs font-semibold text-d-muted';

function KiteIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="kite-sway h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
      <path d="M12 2l7 7-7 9-7-9z M12 2v16 M5 9h14" />
      <path d="M12 18c0 2 3 1 3 4" />
    </svg>
  );
}

export function KiteMode() {
  const client = useQueryClient();
  const admin = useAuth((s) => s.user?.role) === 'admin';
  const kite = useQuery({
    queryKey: ['kite'],
    queryFn: () => api.get<Kite>('/api/v1/ops/settings/kite-mode'),
    refetchInterval: 15000,
  });
  const drops = useQuery({ queryKey: ['drop-points', 'kite'], queryFn: () => getNearbyDropPoints(23.03, 72.55, 10) });
  const [draft, setDraft] = useState<Kite | null>(null);
  const [preview, setPreview] = useState(false);
  // Reload the form only when the saved version changes, so polling never wipes edits.
  useEffect(() => {
    if (kite.data) setDraft(kite.data);
  }, [kite.data?.version]);
  const save = useMutation({
    mutationFn: (d: Kite) =>
      api.request<Kite>('/api/v1/ops/settings/kite-mode', {
        method: 'PUT',
        body: {
          enabled: d.enabled,
          date_from: d.date_from,
          date_to: d.date_to,
          blocked_hours: d.blocked_hours,
          allowed_drop_point_ids: d.allowed_drop_point_ids,
          message: d.message,
        },
      }),
    onSuccess: () => client.invalidateQueries(),
  });

  if (kite.isError)
    return (
      <p role="alert" className="rounded-xl border border-d-line bg-d-panel p-[14px]">
        Kite season settings unavailable.{' '}
        <button className="underline" onClick={() => kite.refetch()}>Try again</button>
      </p>
    );
  if (!draft || !kite.data) return <p className="p-[14px] text-d-muted">Loading kite season…</p>;
  const set = (patch: Partial<Kite>) => setDraft({ ...draft, ...patch });
  const hours = (i: number, key: 'from' | 'to', value: string) =>
    set({ blocked_hours: draft.blocked_hours.map((h, n) => (n === i ? { ...h, [key]: value } : h)) });
  const now = kite.data;

  return (
    <div className="grid items-start gap-[14px] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <form
        className="space-y-3 rounded-xl border border-d-line bg-d-panel p-[14px]"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(draft);
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-head text-lg font-bold">
            <KiteIcon /> Kite season mode (Uttarayan)
          </h2>
          <label className="flex min-h-12 cursor-pointer items-center gap-2 font-bold">
            {draft.enabled ? 'On' : 'Off'}
            <input
              type="checkbox"
              role="switch"
              className="h-6 w-11 accent-d-link"
              checked={draft.enabled}
              disabled={!admin}
              onChange={(e) => set({ enabled: e.target.checked })}
            />
          </label>
        </div>
        <fieldset className="space-y-3" disabled={!admin}>
          <div className="grid grid-cols-2 gap-2.5">
            <label><span className={label}>From</span>
              <input type="date" required className={field} value={draft.date_from} onChange={(e) => set({ date_from: e.target.value })} />
            </label>
            <label><span className={label}>To</span>
              <input type="date" required className={field} value={draft.date_to} onChange={(e) => set({ date_to: e.target.value })} />
            </label>
          </div>
          <div>
            <span className={label}>Blocked hours</span>
            {draft.blocked_hours.map((h, i) => (
              <div key={i} className="mb-2 flex gap-2">
                <input type="time" required aria-label="Blocked from" className={field} value={h.from} onChange={(e) => hours(i, 'from', e.target.value)} />
                <input type="time" required aria-label="Blocked until" className={field} value={h.to} onChange={(e) => hours(i, 'to', e.target.value)} />
                <button type="button" aria-label="Remove these hours" className="min-h-12 min-w-12 rounded-lg border border-d-line"
                  onClick={() => set({ blocked_hours: draft.blocked_hours.filter((_, n) => n !== i) })}>×</button>
              </div>
            ))}
            {draft.blocked_hours.length < 4 && (
              <button type="button" className="min-h-12 text-d-link"
                onClick={() => set({ blocked_hours: [...draft.blocked_hours, { from: '07:00', to: '19:30' }] })}>+ Add hours</button>
            )}
          </div>
          <fieldset>
            <legend className="mb-1 font-bold">Allowed drop points (short, safe routes)</legend>
            {drops.isLoading && <p className="text-d-muted">Loading drop points…</p>}
            {drops.data?.items.length === 0 && <Empty compact scene="locker" title="No drop points yet" body="Add a locker or pad and it will show here." />}
            <div className="max-h-44 overflow-auto">
              {drops.data?.items.map((d) => (
                <label key={d.id} className="flex min-h-12 cursor-pointer items-center gap-2.5">
                  <input type="checkbox" className="h-[18px] w-[18px] accent-d-link"
                    checked={draft.allowed_drop_point_ids.includes(d.id)}
                    onChange={(e) => set({
                      allowed_drop_point_ids: e.target.checked
                        ? [...draft.allowed_drop_point_ids, d.id]
                        : draft.allowed_drop_point_ids.filter((x) => x !== d.id),
                    })} />
                  {d.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block"><span className={label}>Message customers see</span>
            <textarea required maxLength={200} rows={2} className={field + ' py-2'} value={draft.message} onChange={(e) => set({ message: e.target.value })} />
          </label>
        </fieldset>
        {preview && <p className="rounded-lg bg-d-holdBg p-3 text-d-hold">{draft.message}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" aria-pressed={preview} className="min-h-12 rounded-full border border-d-line px-4 text-[13px] font-semibold"
            onClick={() => setPreview(!preview)}>Preview customer view</button>
          {admin ? (
            <button className="min-h-12 rounded-full bg-accent px-4 text-[13px] font-bold text-ink disabled:opacity-40" disabled={save.isPending}>
              Save · version {now.version + 1}
            </button>
          ) : (
            <span className="text-xs text-d-muted">Only an admin can change this.</span>
          )}
        </div>
        <p role="status">{save.error?.message ?? (save.isSuccess ? 'Saved' : '')}</p>
        <p className="text-xs text-d-muted">Thresholds are team assumptions, to agree with the drone partner.</p>
      </form>
      <div className="space-y-[14px]">
        <section className="rounded-xl border border-d-line bg-d-panel p-[14px]">
          <h2 className="mb-2 font-head text-base font-bold">Right now</h2>
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 [&_dd]:text-right [&_dd]:font-bold [&_dt]:text-d-muted">
            <dt>Flying allowed</dt>
            <dd>{now.active_now ? `Only to ${now.allowed_drop_point_ids.length} allowed drop points` : 'Yes'}</dd>
            <dt>Drone orders moved to bikes</dt>
            <dd>{now.moved_to_bike_today} today</dd>
            <dt>Blocked until</dt>
            <dd>{now.blocked_until ?? '—'}</dd>
          </dl>
        </section>
        <section className="rounded-xl border border-d-line bg-d-panel p-[14px]">
          <h2 className="mb-2 font-head text-base font-bold">Battery-aware dispatch</h2>
          <p className="text-[13px]">
            Drones only take a trip if planned energy + 20% reserve fits. {now.waiting_for_battery} orders are waiting for a charged drone.
          </p>
        </section>
      </div>
    </div>
  );
}
