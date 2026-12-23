// S9-FE-07 · S9x-11: the supervisor's SOS board. Drones fly themselves: pause, return or land, nothing else.
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/auth';
import { useWs } from '../../lib/useWs';
import { pill, projector, Status } from '../s8/ui';

type Point = { lat: number; lng: number };
export interface SosRow {
  id: string; kind: 'public' | 'hospital'; status: string; reason: string | null; demo: boolean; item: { name: string };
  sent_at: string; progress_at: string; hub_name: string | null; first_name: string | null; call_choice: string | null;
  owner: { name: string; hub: string | null } | null; place: Point & { label: string | null; accuracy_m: number | null };
  vehicles: { kind: 'drone' | 'rider'; name: string; status: string; goes_to: string; stale: boolean; position: Point | null; destination: Point; updated_at: string | null }[];
  drone: { id: string; name: string; battery_pct: number | null } | null;
  events: { at: string; what: string; actor: string }[];
  from_site?: { name: string }; to_site?: { name: string };
}
interface Reserve { hubs: { hub_id: string; name: string; drone_ready: boolean; rider_ready: boolean; on_duty: boolean; status: string; kits: { item_id: string; ready: number }[] }[] }
interface Org { id: string; name: string; status: string; members: number; sites: string[] }

export const STALL_MS = 90_000;
const DONE = ['closed', 'cancelled', 'cannot_deliver'];
export const open = (r: SosRow) => !DONE.includes(r.status);
/** Longest without progress first. */
export const byStall = (rows: SosRow[]) => [...rows].sort((a, b) => Date.parse(a.progress_at) - Date.parse(b.progress_at));
export const span = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
};
const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' });
const EVENTS: Record<string, string> = {
  received: 'Request received', assigned: 'Vehicle and kit assigned', alert: 'Hub alarm rang', acknowledged: 'Hub confirmed', owned: 'Owner named',
  packed: 'Packed', moving: 'On the way', drone_refused: 'Drone not allowed, rider only', drone_turned_back: 'Drone turned back',
  drone_arrived: 'Drone lowered the kit', rider_arrived: 'Rider arrived', arrived: 'Arrived', rider_added: 'Rider added', escalated: 'Passed to the next hub',
  supervisor_needed: 'Supervisor needed', told_nobody: 'Requester told nobody has confirmed', stalled: 'No progress', phone_viewed: 'Phone number opened',
  in_hand: 'In hand', closed: 'Closed', cancelled: 'Cancelled', cannot_deliver: 'Could not bring', repeat_tap: 'Tapped again', linked: 'Linked to another request',
};
/** What only a supervisor can sort out, read from the request's own history. */
export const attention = (r: Pick<SosRow, 'events' | 'owner'>) => {
  const has = (what: string) => r.events.some((e) => e.what === what);
  if (has('reserve_needed')) return 'Only the reserve rider is left. Decide.';
  if (has('supervisor_needed')) return 'No progress. A supervisor must act.';
  return !r.owner && has('escalated') ? 'Unanswered. Passed to the next hub.' : '';
};
export const eventText = (what: string) => EVENTS[what] ?? what.replaceAll('_', ' ');
const ITEM_HEAD: Record<string, string> = { aed: 'AED', first_aid_kit: 'First aid', foil_blanket: 'Blanket', face_shield: 'Shield' };

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.frequency.value = 880;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
    osc.onended = () => void ctx.close();
  } catch { /* no audio device */ }
}

function Map_({ r }: { r: SosRow }) {
  const at = (p: Point): [number, number] => [p.lng, p.lat];
  const points = [at(r.place), ...r.vehicles.flatMap((v) => [at(v.destination), ...(v.position ? [at(v.position)] : [])])];
  const { xy } = projector(points, 600, 420, 70);
  return (
    <svg viewBox="0 0 600 420" className="w-full" role="img" aria-label="Approximate map of the request and its vehicles">
      <text x="16" y="24" className="fill-d-muted text-[13px]">Approximate map</text>
      {r.vehicles.map((v) => {
        const [dx, dy] = xy(at(v.destination));
        const from = v.position ? xy(at(v.position)) : null;
        const colour = v.kind === 'drone' ? 'stroke-d-flight fill-d-flight' : 'stroke-d-packing fill-d-packing';
        return (
          <g key={v.kind + v.name} className={colour}>
            {from && <line x1={from[0]} y1={from[1]} x2={dx} y2={dy} strokeWidth="3" strokeDasharray={v.status === 'moving' ? undefined : '2 8'} />}
            <rect x={dx - 6} y={dy - 6} width="12" height="12" rx="2" />
            {from && (v.kind === 'drone'
              ? <path d={`M${from[0]} ${from[1] - 11}l11 11-11 11-11-11z`} />
              : <circle cx={from[0]} cy={from[1]} r="9" />)}
            {from && <text x={from[0] + 14} y={from[1] + 4} stroke="none" className="fill-d-text text-[14px] font-semibold">{v.name}{v.stale ? ', position not updating' : ''}</text>}
          </g>
        );
      })}
      <g>
        <circle cx={xy(at(r.place))[0]} cy={xy(at(r.place))[1]} r="8" className="fill-d-link stroke-d-text" strokeWidth="3" />
        <text x={xy(at(r.place))[0] + 14} y={xy(at(r.place))[1] + 18} className="fill-d-text text-[14px] font-semibold">
          {r.first_name ?? r.to_site?.name ?? 'Requester'}{r.place.accuracy_m ? ` (within ${r.place.accuracy_m} m)` : ''}
        </text>
      </g>
    </svg>
  );
}

type Action = { id: string; label: string; path: string; body: object; note: string };

function Orgs() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['orgs'], queryFn: () => api.get<{ items: Org[] }>('/api/v1/ops/orgs') });
  const [sure, setSure] = useState('');
  const [checks, setChecks] = useState<Record<string, Record<string, boolean>>>({});
  const set = useMutation({
    mutationFn: (v: { id: string; status: string }) => api.request(`/api/v1/ops/orgs/${v.id}/verify`, { method: 'POST', body: { status: v.status, checklist: checks[v.id] } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orgs'] }),
  });
  const CHECKS = { registration: 'Registration seen', callback: 'Called back', agreement: 'Agreement signed', clinician: 'Clinician named' };
  return (
    <div className="p-5">
      <Status loading={q.isLoading} error={q.error ?? set.error} retry={() => void q.refetch()} />
      {q.data && !q.data.items.length && <p className="text-d-muted">No organisations have asked yet.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {q.data?.items.map((o) => (
          <li key={o.id} className="rounded-xl border border-d-line bg-d-panel p-4">
            <h2 className="font-head text-lg font-semibold">{o.name}</h2>
            <p className="text-sm text-d-muted">{o.status}. {o.members} members. {o.sites.join('; ')}</p>
            {o.status !== 'verified' && Object.entries(CHECKS).map(([key, label]) => (
              <label key={key} className="flex min-h-12 items-center gap-3 text-sm">
                <input type="checkbox" checked={checks[o.id]?.[key] ?? false} onChange={(e) => setChecks((c) => ({ ...c, [o.id]: { ...c[o.id], [key]: e.target.checked } }))} />
                {label}
              </label>
            ))}
            <button type="button" className={`${pill} mt-2 min-h-12`} disabled={set.isPending}
              onClick={() => {
                if (o.status === 'verified' && sure !== o.id) return setSure(o.id);
                setSure('');
                set.mutate({ id: o.id, status: o.status === 'verified' ? 'suspended' : 'verified' });
              }}>
              {o.status !== 'verified' ? 'Verify' : sure === o.id ? 'Click again to suspend' : 'Suspend'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SosBoard() {
  const qc = useQueryClient();
  const [view, setView] = useState<'requests' | 'orgs'>('requests');
  const [selected, setSelected] = useState<string | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState('');
  const [phones, setPhones] = useState<Record<string, { phone: string | null; owner_phone: string | null }>>({});
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const q = useQuery({ queryKey: ['sos'], queryFn: () => api.get<{ items: SosRow[] }>('/api/v1/ops/sos?status=all'), refetchInterval: 3000 });
  const reserve = useQuery({ queryKey: ['sos-reserve'], queryFn: () => api.get<Reserve>('/api/v1/ops/sos/reserve'), refetchInterval: 10000 });
  useWs(['ops'], (m) => { if (String(m.type).startsWith('sos')) void qc.invalidateQueries({ queryKey: ['sos'] }); });

  const rows = q.data?.items ?? [];
  const waiting = byStall(rows.filter(open));
  const closed = rows.filter((r) => !open(r) && now - Date.parse(r.sent_at) < 86400_000);
  const r = waiting.find((x) => x.id === selected) ?? waiting[0];

  // SOS has sound on, even though other dashboard sounds start off.
  const seen = useRef(new Set<string>());
  useEffect(() => {
    const fresh = waiting.filter((x) => !seen.current.has(x.id));
    fresh.forEach((x) => seen.current.add(x.id));
    if (fresh.length) beep();
  }, [waiting]);

  const run = useMutation({
    mutationFn: (a: Action) => api.request(a.path, { method: 'POST', body: a.body }),
    onSuccess: () => { setAction(null); setReason(''); void qc.invalidateQueries({ queryKey: ['sos'] }); },
  });
  const call = useMutation({
    mutationFn: (id: string) => api.request<{ phone: string | null; owner_phone: string | null }>(`/api/v1/ops/sos/${id}/call`, { method: 'POST' }),
    onSuccess: (data, id) => setPhones((p) => ({ ...p, [id]: data })),
  });
  // The box belongs to one request: selecting it pins it, so re-sorting cannot move the action to another.
  const ask = (label: string, path: string, body: object, note = '') => { run.reset(); setReason(''); setSelected(r!.id); setAction({ id: r!.id, label, path, body, note }); };

  return (
    <div className="flex min-h-full flex-col">
      {rows.some((x) => x.demo) && <p className="bg-d-text py-1.5 text-center text-[15px] font-semibold text-d-bg">Demonstration. No help will be sent.</p>}
      <div className="flex gap-2 px-5 pt-3">
        {(['requests', 'orgs'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} className={`${pill} min-h-12 ${view === v ? 'ring-1 ring-d-link' : ''}`} onClick={() => setView(v)}>
            {v === 'requests' ? 'Requests' : 'Organisation checks'}
          </button>
        ))}
      </div>
      {view === 'orgs' ? <Orgs /> : (
        <div className="grid flex-1 gap-4 p-5 lg:grid-cols-[260px_minmax(0,1fr)_280px]">
          <section aria-label="Open requests">
            <h1 className="font-head text-2xl font-semibold">{q.data ? `${waiting.length} SOS ${waiting.length === 1 ? 'request' : 'requests'} open` : 'SOS requests'}</h1>
            <p className="text-xs text-d-muted">Simulated data</p>
            <Status loading={q.isLoading} error={q.error} retry={() => void q.refetch()} />
            <ul className="mt-3">
              {waiting.map((x) => {
                const idle = now - Date.parse(x.progress_at);
                return (
                  <li key={x.id}>
                    <button type="button" aria-pressed={r?.id === x.id} onClick={() => setSelected(x.id)}
                      className={`w-full border-l-4 p-3 text-left ${r?.id === x.id ? 'border-d-text bg-d-raised' : 'border-transparent'}`}>
                      <b className="block">{x.item.name}{x.kind === 'hospital' ? `, ${x.from_site?.name ?? 'hospital'}` : x.first_name ? `, asked by ${x.first_name}` : ''}</b>
                      <span className="block text-[13px] text-d-muted">{x.id}, {x.place.label ?? 'no place yet'}, {clock(x.sent_at)}</span>
                      {attention(x) && <span className="block text-sm font-semibold text-d-packing">{attention(x)}</span>}
                      <span className="flex items-end justify-between text-sm">
                        {x.owner ? `${x.owner.name}, ${x.owner.hub ?? ''}` : 'Nobody has confirmed'}
                        <b className={`font-head text-2xl ${idle >= STALL_MS ? 'text-d-packing' : ''}`}>{span(idle)}</b>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="text-[13px] text-d-muted">The times are since the last progress. After 1 min 30 s a supervisor must act.</p>
            <h2 className="mt-5 text-[15px] font-semibold">Closed today</h2>
            {!closed.length && <p className="text-sm text-d-muted">Nothing closed yet.</p>}
            <ul className="divide-y divide-d-line">
              {closed.slice(0, 8).map((x) => (
                <li key={x.id} className="py-2 text-sm">
                  <span className="flex justify-between"><b>{x.item.name}, {x.hub_name ?? 'no hub'}</b><span className="text-d-muted">{x.id}</span></span>
                  <span className="text-d-muted">{x.status === 'cannot_deliver' ? 'Could not bring' : x.status === 'cancelled' ? 'Cancelled' : 'In hand'}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[13px] text-d-muted">Places and phone numbers are deleted after 30 days.</p>
          </section>

          <section aria-label="Map and reserve" className="min-w-0">
            {r ? <Map_ r={r} /> : q.data && <p className="py-16 text-center text-d-muted">No open requests.</p>}
            <h2 className="mt-4 font-head text-lg font-semibold">What each hub has left for SOS</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-d-muted">
                  <tr><th>Hub</th><th>Drone</th><th>Rider</th>{reserve.data?.hubs[0]?.kits.map((k) => <th key={k.item_id}>{ITEM_HEAD[k.item_id] ?? k.item_id}</th>)}</tr>
                </thead>
                <tbody>
                  {reserve.data?.hubs.map((h) => (
                    <tr key={h.hub_id} className="border-t border-d-line">
                      <th scope="row" className="py-2">{h.name}{h.status === 'reduced' && <span className="block text-xs text-d-packing">SOS reduced{h.on_duty ? '' : ', nobody on duty'}</span>}</th>
                      <td>{h.drone_ready ? 'Ready' : 'None'}</td><td>{h.rider_ready ? 'Ready' : 'None'}</td>
                      {h.kits.map((k) => <td key={k.item_id} className={k.ready ? '' : 'text-d-packing'}>{k.ready}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {r && (
            <aside aria-label="Selected request">
              <h2 className="font-head text-[22px] font-semibold">{r.owner ? `${r.owner.name} owns this` : 'Nobody owns this yet'}</h2>
              <p className="text-sm text-d-muted">{r.hub_name ?? 'No hub'}</p>
              {r.owner && (phones[r.id]
                ? <p className="text-sm">{r.owner.name}: {phones[r.id].owner_phone ?? 'no number'}</p>
                : <button type="button" className="min-h-12 text-sm font-semibold text-d-link" onClick={() => call.mutate(r.id)}>Call {r.owner.name}</button>)}
              <p className="font-head text-5xl font-semibold">{span(now - Date.parse(r.sent_at))}</p>
              <p className="text-sm text-d-muted">since the request.{r.call_choice === 'someone_calling' ? ' Someone there is calling 112.' : r.call_choice === 'cannot_call' ? ' They cannot call 112.' : ''}</p>
              <ol className="my-4 space-y-2">
                {r.events.map((e, i) => (
                  <li key={i} className="flex justify-between gap-3 text-sm"><span>{eventText(e.what)}</span><span className="text-d-muted">{clock(e.at)}</span></li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2">
                {phones[r.id]
                  ? <p className="self-center text-sm">{r.first_name ?? 'Requester'}: {phones[r.id].phone ?? 'no number'}</p>
                  : <button type="button" className={`${pill} min-h-12`} onClick={() => call.mutate(r.id)}>Call {r.first_name ?? 'requester'}</button>}
                <button type="button" className={`${pill} min-h-12`} onClick={() => ask('Add a rider', `/api/v1/ops/sos/${r.id}/send-rider`, {})}>Add a rider</button>
                <button type="button" className={`${pill} min-h-12`} onClick={() => ask('Say we cannot bring it', `/api/v1/ops/sos/${r.id}/cannot-deliver`, {}, 'reason')}>Cannot bring</button>
              </div>
              {r.drone && (
                <div className="mt-5 border-t border-d-line pt-3">
                  <h3 className="font-head text-lg font-semibold">{r.drone.name} flies itself</h3>
                  <p className="text-sm text-d-muted">A supervisor may only do these three things.{r.drone.battery_pct != null && ` ${r.drone.battery_pct}% charged.`}</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {([['Pause', 'pause'], ['Return', 'return_to_hub'], ['Land', 'emergency_land']] as const).map(([label, command]) => (
                      <button key={command} type="button" className="min-h-16 rounded-xl border border-d-line font-semibold"
                        onClick={() => ask(`${label} ${r.drone!.name}`, `/api/v1/ops/drones/${r.drone!.id}/command`, { action: command }, 'reason')}>{label}</button>
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-d-muted">Each one asks you to confirm.</p>
                </div>
              )}
              {action && action.id === r.id && (
                <div role="alertdialog" aria-label={action.label} onKeyDown={(e) => e.key === 'Escape' && setAction(null)} className="mt-4 rounded-xl border border-d-link bg-d-panel p-4">
                  <p className="font-semibold">{action.label}?</p>
                  {action.note === 'reason' && (
                    <label className="mt-2 block text-sm">Reason
                      <input autoFocus className="mt-1 h-12 w-full rounded-lg border border-d-line bg-d-raised px-2.5" maxLength={60} value={reason} onChange={(e) => setReason(e.target.value)} />
                    </label>
                  )}
                  {run.error && <p role="alert" className="mt-2 text-sm text-d-errorText">{(run.error as Error).message}</p>}
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="min-h-12 rounded-full bg-accent px-5 font-semibold text-ink" disabled={run.isPending || (action.note === 'reason' && !reason.trim())}
                      onClick={() => run.mutate(action.note === 'reason' ? { ...action, body: { ...action.body, reason: reason.trim() } } : action)}>Confirm</button>
                    <button type="button" className={`${pill} min-h-12`} onClick={() => setAction(null)}>Keep as it is</button>
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
