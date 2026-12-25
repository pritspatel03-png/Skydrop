// S9-FE-07 · S9x-11: the supervisor's SOS board. Drones fly themselves: pause, return or land, nothing else.
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/auth';
import { useWs } from '../../lib/useWs';
import { Icon } from '../../components/design/Svg';
import { SosView } from '../../components/design/S9x11';
import { SosMap } from '../../components/SosMap';
import { Status } from '../s8/ui';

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

type Action = { id: string; label: string; path: string; body: object; note: string };

function Orgs({ onBack }: { onBack: () => void }) {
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
    <div className="op h-full overflow-auto" style={{ padding: '18px 24px', background: '#0A1320' }}>
      <button type="button" className="lk flex items-center" style={{ height: 32, gap: 6 }} onClick={onBack}>
        <Icon d="M15 6l-6 6 6 6" /> SOS requests
      </button>
      <h1 className="j" style={{ fontSize: 26, lineHeight: '40px', fontWeight: 600 }}>Organisation checks</h1>
      <Status loading={q.isLoading} error={q.error ?? set.error} retry={() => void q.refetch()} />
      {q.data && !q.data.items.length && <p className="dm">No organisations have asked yet.</p>}
      <ul style={{ maxWidth: 760 }}>
        {q.data?.items.map((o) => (
          <li key={o.id} style={{ padding: '16px 0', borderTop: '1px solid #24344D' }}>
            <h2 className="j" style={{ fontSize: 17, lineHeight: '26px', fontWeight: 600 }}>{o.name}</h2>
            <p className="dm" style={{ fontSize: 14 }}>{o.status}. {o.members} members. {o.sites.join('; ')}</p>
            {o.status !== 'verified' && (
              <div className="flex flex-wrap" style={{ gap: '0 24px' }}>
                {Object.entries(CHECKS).map(([key, label]) => (
                  <label key={key} className="flex items-center" style={{ minHeight: 48, gap: 10, fontSize: 14 }}>
                    <input type="checkbox" className="tick" checked={checks[o.id]?.[key] ?? false} onChange={(e) => setChecks((c) => ({ ...c, [o.id]: { ...c[o.id], [key]: e.target.checked } }))} />
                    {label}
                  </label>
                ))}
              </div>
            )}
            <button type="button" className="ob" style={{ height: 44, marginTop: 8 }} disabled={set.isPending}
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

  if (view === 'orgs') return <Orgs onBack={() => setView('requests')} />;
  const who = (x: SosRow) => (x.kind === 'hospital' ? `, ${x.from_site?.name ?? 'hospital'}` : x.first_name ? `, asked by ${x.first_name}` : '');
  const caller = r?.first_name ?? r?.to_site?.name ?? 'requester';
  const rider = r?.vehicles.find((v) => v.kind === 'rider');
  const link = { fontSize: 14, lineHeight: '20px' };
  return (
    <SosView
      demo={rows.some((x) => x.demo)}
      title={q.data ? `${waiting.length || 'No'} SOS ${waiting.length === 1 ? 'request' : 'requests'} open` : 'SOS requests'}
      extra={<button type="button" className="lk" style={{ fontSize: 13 }} onClick={() => setView('orgs')}>Organisation checks</button>}
      status={<Status loading={q.isLoading} error={q.error ?? reserve.error ?? call.error} retry={() => { call.reset(); void q.refetch(); void reserve.refetch(); }} />}
      requests={waiting.map((x) => {
        const idle = now - Date.parse(x.progress_at);
        const late = idle >= STALL_MS;
        return {
          id: x.id,
          title: x.item.name + who(x),
          line: `${x.id}, ${x.place.label ?? 'no place yet'}, ${clock(x.sent_at)}`,
          owner: x.owner ? `${x.owner.name}, ${x.owner.hub ?? ''}` : 'Nobody has confirmed',
          time: span(idle),
          late,
          note: attention(x) || (late && x.events.length ? `${eventText(x.events[x.events.length - 1].what)}. Nothing since.` : undefined),
          call:
            late && x.owner
              ? { label: phones[x.id] ? `${x.owner.name}: ${phones[x.id].owner_phone ?? 'no number'}` : `Call ${x.owner.name}`, onCall: () => { setSelected(x.id); if (!phones[x.id]) call.mutate(x.id); } }
              : undefined,
        };
      })}
      selected={r?.id}
      onSelect={setSelected}
      closed={closed.slice(0, 8).map((x) => ({
        id: x.id,
        title: `${x.item.name}, ${x.hub_name ?? 'no hub'}`,
        result: x.status === 'cannot_deliver' ? 'Could not bring' : x.status === 'cancelled' ? 'Cancelled' : 'In hand',
      }))}
      map={
        r ? (
          <SosMap
            key={r.id}
            place={{ lat: r.place.lat, lng: r.place.lng }}
            name={caller === 'requester' ? 'Requester' : caller}
            note={r.place.accuracy_m ? `within ${r.place.accuracy_m} m` : undefined}
            vehicles={r.vehicles.map((v) => ({
              kind: v.kind, name: v.name, position: v.position, destination: v.destination,
              note: v.stale ? 'position not updating' : v.kind === 'drone' && r.drone?.battery_pct != null ? `${r.drone.battery_pct}% charged` : undefined,
            }))}
          />
        ) : (
          q.data && <p className="dm absolute inset-0 grid place-items-center" style={{ fontSize: 15 }}>No open requests.</p>
        )
      }
      kits={(reserve.data?.hubs[0]?.kits ?? []).map((k) => ITEM_HEAD[k.item_id] ?? k.item_id)}
      reserve={(reserve.data?.hubs ?? []).map((h) => ({
        id: h.hub_id,
        hub: h.name,
        warning: h.status === 'reduced' ? `SOS reduced${h.on_duty ? '' : ', nobody on duty'}` : undefined,
        drone: h.drone_ready ? 'Ready' : 'None',
        rider: h.rider_ready ? 'Ready' : 'None',
        kits: h.kits.map((k) => k.ready),
      }))}
      side={
        r && {
          title: r.owner ? `${r.owner.name} owns this` : 'Nobody owns this yet',
          hub: r.hub_name ? `${r.hub_name} hub` : 'No hub',
          callOwner:
            r.owner &&
            (phones[r.id] ? (
              <span className="n">{phones[r.id].owner_phone ?? 'no number'}</span>
            ) : (
              <button type="button" className="lk" style={link} disabled={call.isPending} onClick={() => call.mutate(r.id)}>Call {r.owner.name}</button>
            )),
          since: span(now - Date.parse(r.sent_at)),
          sinceText: `since the request.${r.call_choice === 'someone_calling' ? ' Someone there is calling 112.' : r.call_choice === 'cannot_call' ? ' They cannot call 112.' : ''}`,
          steps: r.events.map((e, i) => ({
            what: e.what === 'received' && r.first_name ? `${r.first_name} sent the request` : eventText(e.what),
            detail:
              i === r.events.length - 1
                ? `last progress, ${span(now - Date.parse(r.progress_at))} ago`
                : e.what === 'acknowledged' ? `${span(Date.parse(e.at) - Date.parse(r.sent_at))} after the request` : undefined,
            time: clock(e.at),
          })),
          next: 'Next: someone says it is in hand',
          actions: (
            <>
              {phones[r.id] ? (
                <p className="n self-center" style={{ fontSize: 14 }}>{caller}: {phones[r.id].phone ?? 'no number'}</p>
              ) : (
                <button type="button" className="ob" disabled={call.isPending} onClick={() => call.mutate(r.id)}>Call {caller}</button>
              )}
              <button type="button" className="ob" onClick={() => ask('Add a rider', `/api/v1/ops/sos/${r.id}/send-rider`, {})}>Add a rider</button>
              <button type="button" className="ob" onClick={() => ask('Say we cannot bring it', `/api/v1/ops/sos/${r.id}/cannot-deliver`, {}, 'reason')}>We cannot bring it</button>
            </>
          ),
          drone: r.drone
            ? {
                name: r.drone.name,
                text: `A supervisor may only do these three things.${r.drone.battery_pct != null ? ` It has ${r.drone.battery_pct}% battery.` : ''}`,
                note: `Each one asks you to confirm.${rider ? ` ${rider.name} keeps riding whatever you choose.` : ''}`,
                onCommand: (command) =>
                  ask(`${{ pause: 'Pause', return_to_hub: 'Return', emergency_land: 'Land' }[command]} ${r.drone!.name}`, `/api/v1/ops/drones/${r.drone!.id}/command`, { action: command }, 'reason'),
              }
            : undefined,
          dialog: action && action.id === r.id && (
            <div role="alertdialog" aria-label={action.label} className="sos-dialog" onKeyDown={(e) => e.key === 'Escape' && setAction(null)}>
              <p className="j" style={{ fontSize: 17, lineHeight: '26px', fontWeight: 600 }}>{action.label}?</p>
              {action.note === 'reason' && (
                <label className="block" style={{ marginTop: 8, fontSize: 14 }}>Reason
                  <input autoFocus maxLength={60} value={reason} onChange={(e) => setReason(e.target.value)} />
                </label>
              )}
              {run.error && <p role="alert" className="bad" style={{ marginTop: 8 }}>{(run.error as Error).message}</p>}
              <div className="grid grid-cols-2" style={{ gap: 12, marginTop: 14 }}>
                <button type="button" className="ob" style={{ height: 48 }} autoFocus={action.note !== 'reason'} onClick={() => setAction(null)}>Keep as it is</button>
                <button type="button" className="mb" style={{ height: 48 }} disabled={run.isPending || (action.note === 'reason' && !reason.trim())}
                  onClick={() => run.mutate(action.note === 'reason' ? { ...action, body: { ...action.body, reason: reason.trim() } } : action)}>Confirm</button>
              </div>
            </div>
          ),
        }
      }
    />
  );
}
