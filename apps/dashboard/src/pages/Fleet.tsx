import { HubFilter } from '../components/Layout';
import { motion, AnimatePresence } from 'motion/react';
import { useReducedMotion } from '../motion';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, useAuth } from '../lib/auth';
import { getFleetDrones } from '../lib/ops';

type Safety = {
  active_holds: { id: string; type: string; hub_id: string | null; reason: string }[];
  kite_mode: { enabled: boolean };
  thresholds: {
    wind_mps: number;
    gust_mps: number;
    rain_mm_h: number;
    temp_c: number;
    visibility_km: number;
  };
  weather: {
    wind_mps: number;
    gust_mps: number;
    rain_mm_h: number;
    visibility_km: number;
    temp_c: number;
  } | null;
};
const button =
  'min-h-12 motion-safe:transition-transform motion-safe:active:scale-[.98] rounded-button border border-d-line bg-d-raised px-3 py-2 hover:brightness-125 disabled:opacity-40';
function useSafety() {
  return useQuery({
    queryKey: ['safety'],
    queryFn: () => api.get<Safety>('/api/v1/safety/status'),
    refetchInterval: 15000,
  });
}
function useAction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ path, body, remove }: { path: string; body?: object; remove?: boolean }) =>
      api.request('/api/v1/ops/' + path, { method: remove ? 'DELETE' : 'POST', body }),
    onSuccess: () => client.invalidateQueries(),
  });
}
export function MapHolds() {
  const safety = useSafety();
  return (
    <div className="absolute left-3 top-3 space-y-1">
      {safety.data?.active_holds.map((h) => (
        <p key={h.id} className="rounded bg-d-holdBg p-2 text-d-hold">
          {h.hub_id ?? 'City'} on hold · {h.reason}
        </p>
      ))}
    </div>
  );
}
export function OrderControls({
  id,
  hub,
  status,
  onAssigned,
}: {
  id: string;
  hub: string | null;
  status?: string;
  onAssigned: () => void;
}) {
  const action = useAction();
  const [value, setValue] = useState('');
  const [drone, setDrone] = useState('');
  const editable = !!status && ['paid', 'accepted', 'packing', 'ready'].includes(status);
  const fleet = useQuery({
    queryKey: ['fleet', hub],
    queryFn: () => getFleetDrones(hub),
    refetchInterval: 10000,
  });
  return (
    <fieldset className="mt-4 space-y-2 text-sm" disabled={action.isPending}>
      <input
        className={button}
        placeholder="Reason for hold"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {editable && (
        <fieldset className="space-y-2">
          <legend className="py-2 font-semibold">Choose a drone</legend>
          {fleet.data?.items.map((d) => {
            const reason =
              d.health !== 'ok' ? 'Health check required' : d.status !== 'idle' ? d.status : null;
            return (
              <button
                type="button"
                aria-pressed={drone === d.id}
                key={d.id}
                disabled={!!reason}
                onClick={() => setDrone(d.id)}
                className={
                  'flex w-full justify-between rounded-xl border px-3 py-3 text-left disabled:opacity-50 motion-safe:transition-colors ' +
                  (drone === d.id ? 'border-d-link bg-d-placedBg' : 'border-d-line')
                }
              >
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={
                      'h-5 w-5 rounded-full border ' +
                      (drone === d.id ? 'border-[6px] border-d-link' : 'border-d-muted')
                    }
                  />
                  <span>
                    <strong>{d.id}</strong> · {d.hub_id}
                    <span className="block text-xs text-d-muted">{reason || 'Available'}</span>
                  </span>
                </span>
                <span>{d.battery_pct ?? '—'}%</span>
              </button>
            );
          })}
        </fieldset>
      )}
      <div className="flex gap-2">
        {['hold', 'release', 'reassign'].map((name) => (
          <button
            className={button}
            key={name}
            disabled={
              name === 'release'
                ? status !== 'on_hold'
                : !editable ||
                  (name === 'hold'
                    ? !value.trim()
                    : !fleet.data?.items.some(
                        (d) => d.id === drone && d.status === 'idle' && d.health === 'ok',
                      ))
            }
            onClick={() =>
              action.mutate(
                {
                  path: 'orders/' + id + '/' + name,
                  body:
                    name === 'hold'
                      ? { reason: value }
                      : name === 'release'
                        ? {}
                        : { drone_id: drone },
                },
                {
                  onSuccess: () => {
                    if (name === 'reassign') onAssigned();
                  },
                },
              )
            }
          >
            {name}
          </button>
        ))}
      </div>
      <div role="status">{action.error?.message ?? (action.isSuccess ? 'Order updated' : '')}</div>
    </fieldset>
  );
}
const flightLabels: Record<string, string> = {
  in_flight_out: 'Outbound',
  autonomous_in_flight: 'Autonomous flight',
  autonomous_returning: 'Auto return',
  held_weather: 'Weather hold',
  held_hub: 'Hub hold',
  idle: 'Ready',
};
export function Fleet() {
  const hub = useAuth((s) => s.hubId);
  const fleet = useQuery({
    queryKey: ['fleet', hub],
    queryFn: () => getFleetDrones(hub),
    refetchInterval: 10000,
  });
  const safety = useSafety();
  const action = useAction();
  const [reason, setReason] = useState('');
  const reduce = useReducedMotion();
  const [target, setTarget] = useState<{ id: string; command: string; flight: string } | null>(
    null,
  );
  const [message, setMessage] = useState('');
  const current =
    target &&
    fleet.data?.items.some((d) => d.id === target.id && d.current_flight_id === target.flight);
  const weather = safety.data?.weather;
  const limits = safety.data?.thresholds;
  const kite = safety.data?.kite_mode.enabled;
  return (
    <fieldset
      disabled={action.isPending}
      className="h-full min-w-0 space-y-3 overflow-auto p-5 text-sm text-d-text"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-head text-xl font-bold leading-10">
          Fleet and safety{' '}
          <span className="rounded-lg bg-d-raised px-2.5 py-1.5 text-xs text-d-muted text-d-muted">
            Simulated data
          </span>
        </h1>
        <HubFilter />
      </header>
      <div className="grid items-start gap-4 min-[1380px]:grid-cols-[minmax(0,1fr)_304px]">
        <aside className="max-[1379px]:order-last min-[1380px]:col-start-2 min-[1380px]:row-start-1">
          <div className="rounded-xl border border-d-line bg-d-panel p-[14px]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-head text-base font-bold">Weather · Ahmedabad</h2>
              <span className="text-xs text-d-muted">15 s refresh</span>
            </div>
            {weather && limits ? (
              <div className="divide-y divide-d-line">
                {(
                  [
                    ['wind_mps', 'Wind', 'm/s'],
                    ['gust_mps', 'Gusts', 'm/s'],
                    ['rain_mm_h', 'Rain', 'mm/h'],
                    ['visibility_km', 'Visibility', 'km'],
                    ['temp_c', 'Temperature', '°C'],
                  ] as const
                ).map(([key, label, unit]) => {
                  const min = key === 'visibility_km';
                  const exceeded = min ? weather[key] < limits[key] : weather[key] > limits[key];
                  return (
                    <div
                      className="grid grid-cols-[1fr_auto_78px] items-center gap-2 py-2"
                      key={key}
                    >
                      <p className="text-xs text-d-muted">{label}</p>
                      <p
                        className={
                          'text-sm font-bold tabular-nums motion-safe:transition-colors motion-safe:duration-[250ms] ' +
                          (exceeded ? 'text-rose-400' : 'text-d-text')
                        }
                      >
                        {weather[key]} <small className="text-xs">{unit}</small>
                      </p>
                      <p className="text-xs text-d-muted">
                        {exceeded ? 'Outside limit · ' : ''}
                        {min ? 'Min' : 'Max'} {limits[key]} {unit}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              'Weather unavailable'
            )}
            <div className="my-3 grid gap-2 border-t border-d-line pt-4">
              <input
                className={button}
                placeholder="Hold reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <button
                className={button}
                disabled={!reason.trim()}
                onClick={() =>
                  action.mutate({
                    path: 'holds',
                    body: { scope: hub ? 'hub' : 'city', hub_id: hub, reason },
                  })
                }
              >
                Hold {hub ?? 'entire city'}
              </button>
              <button
                className={button}
                disabled={!safety.data}
                onClick={() => action.mutate({ path: 'kite-mode', body: { enabled: !kite } })}
              >
                {kite ? 'Disable' : 'Enable'} citywide kite mode
              </button>
            </div>
            <AnimatePresence initial={false}>
              {safety.data?.active_holds.map((h) => (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.25 }}
                  key={h.id}
                  className="flex items-center gap-4 overflow-hidden rounded-button bg-d-holdBg px-3 text-d-hold"
                >
                  <motion.span
                    className="my-4 h-2 w-2 rounded-full bg-current"
                    animate={reduce ? {} : { opacity: [1, 0.25, 1] }}
                    transition={{ duration: 0.6, repeat: 1 }}
                  />
                  {h.hub_id ?? 'City'} · {h.reason}
                  {h.type === 'manual' && (
                    <button
                      className={button}
                      onClick={() => action.mutate({ path: 'holds/' + h.id, remove: true })}
                    >
                      Release
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <p role="status">
            {action.error?.message ??
              safety.error?.message ??
              fleet.error?.message ??
              (action.isSuccess ? 'Action accepted' : '')}
          </p>
        </aside>
        <section className="min-w-0 overflow-auto rounded-xl border border-d-line bg-d-panel">
          <h2 className="p-4 text-base font-bold">
            Drones ({fleet.data?.items.length ?? 0}){' '}
            <span className="ml-2 text-xs font-normal text-d-muted">
              All flights are autonomous. You supervise.
            </span>
          </h2>
          <table className="fleet-table w-full text-left text-[13px] [&_td]:px-3 [&_th]:px-3 [&_th]:py-2">
            <thead className="bg-d-raised text-xs text-d-muted">
              <tr>
                {[
                  'Drone',
                  'Hub',
                  'Status',
                  'Battery',
                  'Health',
                  'Flights today',
                  'Maintenance',
                  'Order',
                  'Command',
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fleet.data?.items.map((d) => (
                <tr className="border-t border-d-line" key={d.id}>
                  <td data-field="Drone" className="py-3">
                    {d.id}
                  </td>
                  <td data-field="Hub">
                    {d.hub_id.replace(/^hub_/, '').replace(/^./, (c) => c.toUpperCase())}
                  </td>
                  <td data-field="Status" data-state={d.status}>
                    <span className="rounded-full bg-d-raised px-2 py-1 font-semibold">
                      {flightLabels[d.status] ??
                        d.status.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase())}
                    </span>
                  </td>
                  <td data-field="Battery">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-10 rounded-full bg-d-raised">
                        <div
                          className={
                            'h-full rounded-full ' +
                            ((d.battery_pct ?? 0) < 25
                              ? 'bg-d-hold'
                              : (d.battery_pct ?? 0) < 50
                                ? 'bg-d-packing'
                                : 'bg-d-delivered')
                          }
                          style={{ width: (d.battery_pct ?? 0) + '%' }}
                        />
                      </div>
                      {d.battery_pct ?? '—'}%
                    </div>
                  </td>
                  <td
                    data-field="Health"
                    className={d.health === 'ok' ? 'text-d-delivered' : 'text-d-packing'}
                  >
                    {d.health === 'ok' ? 'Healthy' : (d.health ?? 'Unknown').replaceAll('_', ' ')}
                  </td>
                  <td data-field="Flights today">{d.flights_today}</td>
                  <td data-field="Maintenance">
                    {d.next_maintenance_due_at
                      ? new Date(d.next_maintenance_due_at).toLocaleDateString()
                      : '—'}
                  </td>
                  <td data-field="Order">{d.current_order_id ?? '—'}</td>
                  <td data-field="Command">
                    {d.current_flight_id && (
                      <select
                        aria-label={`Command for ${d.id}`}
                        className="fleet-command"
                        value=""
                        onChange={(e) => {
                          const command = e.target.value;
                          if (command && d.current_flight_id) {
                            action.reset();
                            setMessage('');
                            setTarget({ command, id: d.id, flight: d.current_flight_id });
                          }
                        }}
                      >
                        <option value="">Actions</option>
                        {['pause', 'resume', 'return_to_hub', 'emergency_land'].map((op) => (
                          <option key={op} value={op}>
                            {op.replaceAll('_', ' ')}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      {target && (
        <CommandDialog
          target={target}
          current={!!current}
          close={() => setTarget(null)}
          onDone={() =>
            setMessage(target.id + ' · ' + target.command.replaceAll('_', ' ') + ' accepted')
          }
        />
      )}
      {message && (
        <button
          className="fixed bottom-6 right-6 rounded-xl bg-d-raised p-4"
          role="status"
          onClick={() => setMessage('')}
        >
          {message} ×
        </button>
      )}
    </fieldset>
  );
}

type Target = { command: string; id: string; flight: string };
function CommandDialog({
  target,
  current,
  close,
  onDone,
}: {
  target: Target;
  current: boolean;
  close: () => void;
  onDone: () => void;
}) {
  const action = useAction();
  const reduce = useReducedMotion();
  const [note, setNote] = useState('');
  return (
    <>
      {' '}
      {target && (
        <dialog
          ref={(node) => {
            if (node && !node.open) node.showModal();
          }}
          onCancel={(e) => {
            e.preventDefault();
            if (!action.isPending) close();
          }}
          aria-labelledby="command-title"
          className="fixed inset-auto left-1/2 top-1/2 !m-0 -translate-x-1/2 -translate-y-1/2 w-[480px] shadow-2xl rounded-[20px] border border-d-hold bg-d-panel text-d-text backdrop:bg-[#050A12]/60"
        >
          <motion.form
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="space-y-[14px] p-6 text-sm"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                !current ||
                action.isPending ||
                (target.command === 'emergency_land' && !note.trim())
              )
                return;
              action.mutate(
                {
                  path: 'drones/' + target.id + '/command',
                  body: { action: target.command, reason: note.trim() },
                },
                {
                  onSuccess: () => {
                    onDone();
                    close();
                  },
                },
              );
            }}
          >
            <h2
              id="command-title"
              className="font-head text-[22px] leading-7 font-bold first-letter:uppercase"
            >
              {target.command.replaceAll('_', ' ')} {target.id}?
            </h2>
            <p className="text-d-muted leading-[21px]">
              {target.command === 'emergency_land'
                ? 'The drone lands at the nearest safe spot it picks itself. The order will be marked failed and the team gets an alert. This is saved in the audit log.'
                : 'Flight ' + target.flight}
            </p>
            {target.command === 'emergency_land' && (
              <label className="block text-[13px] leading-4 font-semibold">
                Reason (required)
                <textarea
                  required
                  className={
                    'mt-1.5 block h-20 w-full resize-none rounded-[10px] border border-d-hold bg-d-raised p-2'
                  }
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <span className="mt-1.5 block h-[15px] text-xs font-semibold text-d-hold">
                  {!note.trim() && 'Write a reason to continue'}
                </span>
              </label>
            )}
            {!current && <p role="alert">The active flight has changed. Check the fleet again.</p>}
            {action.error && <p role="alert">{action.error.message}</p>}
            <div className="grid h-12 grid-cols-2 gap-2.5 font-bold">
              <button
                type="button"
                disabled={action.isPending}
                className={button + ' !bg-transparent'}
                onClick={() => close()}
              >
                Cancel
              </button>
              <button
                className={
                  button +
                  (target.command === 'emergency_land'
                    ? ' !bg-rose-700 text-white disabled:!bg-[#3A2530] disabled:!opacity-100 disabled:text-[#B98A90]'
                    : '')
                }
                disabled={
                  !current ||
                  action.isPending ||
                  (target.command === 'emergency_land' && !note.trim())
                }
              >
                {target.command === 'emergency_land' ? 'Land now' : 'Confirm'}
              </button>
            </div>
          </motion.form>
        </dialog>
      )}
    </>
  );
}
export function Supervisor({ id }: { id: string }) {
  const hub = useAuth((s) => s.hubId);
  const fleet = useQuery({
    queryKey: ['fleet', hub],
    queryFn: () => getFleetDrones(hub),
    refetchInterval: 5000,
  });
  const flight = fleet.data?.items.find((d) => d.id === id)?.current_flight_id;
  const [target, setTarget] = useState<Target | null>(null);
  const [message, setMessage] = useState('');
  if (!flight && !target && !message) return null;
  return (
    <div className="mt-4 space-y-3 text-sm">
      <p className="rounded-xl bg-d-raised p-3 text-xs text-d-muted">
        Autonomous flight. The drone returns or lands on its own for wind, low battery, lost signal
        or a new no-fly zone. Use these only if needed.
      </p>
      <h3 className="font-semibold text-d-muted">Supervisor overrides</h3>
      <div className="grid grid-cols-2 gap-2">
        {[
          ['pause', 'Pause (hover)', 'Holds position'],
          ['resume', 'Resume', 'Continue route'],
          ['return_to_hub', 'Return to hub', 'End this route'],
          ['emergency_land', 'Emergency land', 'Nearest safe spot'],
        ].map(([command, label, sub]) => (
          <button
            key={command}
            disabled={!flight}
            className={
              button +
              ' !rounded-xl text-left font-bold min-h-14 ' +
              (command === 'emergency_land' ? 'text-d-hold' : '')
            }
            onClick={() => {
              if (flight) {
                setMessage('');
                setTarget({ id, flight, command });
              }
            }}
          >
            {label}
            <span className="block text-xs font-normal text-d-muted">{sub}</span>
          </button>
        ))}
      </div>
      <div role="status">{message}</div>
      {target && (
        <CommandDialog
          target={target}
          current={flight === target.flight}
          close={() => setTarget(null)}
          onDone={() => setMessage(target.command.replaceAll('_', ' ') + ' accepted')}
        />
      )}
    </div>
  );
}
