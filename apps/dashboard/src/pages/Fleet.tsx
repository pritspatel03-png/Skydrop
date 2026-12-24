import { HubFilter } from '../components/Layout';
import { motion } from 'motion/react';
import { useSearchParams } from 'react-router-dom';
import { useReducedMotion } from '../motion';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, useAuth } from '../lib/auth';
import { getFleetDrones, type Drone } from '../lib/ops';
import { ConfirmPanel, DroneSide, FleetView, type Command, type DroneRow } from '../components/design/RO09';
import { Icon } from '../components/design/Svg';
import { KiteMode } from './KiteMode';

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
    <div className="absolute left-3 top-12 space-y-1">
      {safety.data?.active_holds.map((h) => (
        <p key={h.id} className="rounded bg-d-holdBg p-2 text-d-hold">
          {h.hub_id ?? 'City'} on hold · {h.reason}
        </p>
      ))}
    </div>
  );
}
const mark = (d: Drone): DroneRow['mark'] => {
  if (d.status.startsWith('held')) return 'held';
  if (/return/.test(d.status)) return 'home';
  if (d.current_flight_id) return 'flying';
  if (d.status === 'charging') return 'charging';
  return d.status === 'idle' ? 'ready' : 'held';
};
const words: Record<string, string> = { flying: 'flying', home: 'coming home', charging: 'charging', ready: 'ready' };
const place = (id: string) => id.replace(/^hub_/, '').replace(/^./, (c) => c.toUpperCase());
const status = (d: Drone) =>
  d.health && d.health !== 'ok'
    ? d.health.replaceAll('_', ' ')
    : d.status === 'held_weather'
      ? 'held for weather'
      : d.status === 'held_hub'
        ? 'held'
        : (words[mark(d)] ?? d.status.replaceAll('_', ' '));
const QUESTIONS: Record<Command, [title: (id: string) => string, text: string, yes: string]> = {
  pause: [(id) => `Pause ${id}?`, 'It hovers where it is until you resume it. The battery keeps going down.', 'Pause'],
  resume: [(id) => `Resume ${id}?`, 'It continues its route.', 'Resume'],
  return_to_hub: [(id) => `Bring ${id} back?`, 'It ends this route and flies to its hub.', 'Return'],
  emergency_land: [(id) => `Land ${id} now?`, 'It lands at the nearest safe spot it picks itself. The order is marked failed and the team gets an alert.', 'Land now'],
};

export function Fleet() {
  const hub = useAuth((s) => s.hubId);
  const [params, setParams] = useSearchParams();
  const fleet = useQuery({
    queryKey: ['fleet', hub],
    queryFn: () => getFleetDrones(hub),
    refetchInterval: 10000,
  });
  const safety = useSafety();
  const action = useAction();
  const [picked, setPicked] = useState('');
  const [reason, setReason] = useState('');
  const [holding, setHolding] = useState(false);
  // The flight is kept, so a command never reaches a later flight of the same drone.
  const [target, setTarget] = useState<{ id: string; command: Command; flight: string } | null>(null);
  const [message, setMessage] = useState('');

  if (params.get('view') === 'kite')
    return (
      <div className="space-y-4 p-5 text-sm">
        <button className="text-d-link font-semibold" onClick={() => setParams({})}>
          Back to fleet
        </button>
        <KiteMode />
      </div>
    );

  const drones = fleet.data?.items ?? [];
  const chosen = drones.find((d) => d.id === picked) ?? drones.find((d) => d.current_flight_id) ?? drones[0];
  const flying = !!chosen?.current_flight_id;
  const asking = target && target.id === chosen?.id ? target : null;
  const current = !!asking && chosen?.current_flight_id === asking.flight;
  const able = drones.filter((d) => mark(d) !== 'held' && (d.current_flight_id || d.status === 'idle' || d.status === 'charging') && (!d.health || d.health === 'ok')).length;
  const flown = drones.reduce((n, d) => n + (d.flights_today ?? 0), 0);
  const w = safety.data?.weather;
  const t = safety.data?.thresholds;
  const holds = safety.data?.active_holds ?? [];
  const spare = w && t ? Math.round((t.gust_mps - w.gust_mps) * 10) / 10 : 0;
  const landing = asking?.command === 'emergency_land';
  const reset = () => {
    setTarget(null);
    setReason('');
    action.reset();
  };

  return (
    <FleetView
      tools={
        <>
          <HubFilter />
          <button className="ob whitespace-nowrap" style={{ gap: 8 }} onClick={() => setParams({ view: 'kite' })}>
            <Icon size={18} d="M12 2l6 7-6 8-6-8zM12 2v15M6 9h12M12 17c0 3-4 1-4 5" />
            Kite season
          </button>
          <button
            className="ob whitespace-nowrap"
            style={{ gap: 8 }}
            onClick={() => {
              reset();
              setHolding(true);
            }}
          >
            <Icon size={18} d="M12 5v14M5 12h14" />
            {hub ? 'Hold this hub' : 'Hold the city'}
          </button>
        </>
      }
      headline={
        fleet.isPending
          ? 'Loading the fleet…'
          : fleet.isError
            ? 'The fleet could not be loaded'
            : `${able} of ${drones.length} drones can fly.` + (w ? (spare >= 0 ? ` Gusts are ${spare} m/s below the limit.` : ` Gusts are ${-spare} m/s over the limit.`) : '')
      }
      text={fleet.data ? `${flown} ${flown === 1 ? 'flight' : 'flights'} today. Every flight is autonomous, you supervise.` : ''}
      rowsNote={
        fleet.isError ? (
          <button className="lk" role="alert" onClick={() => void fleet.refetch()}>
            Try again
          </button>
        ) : fleet.data && !drones.length ? (
          <p className="dm">This hub has no drones.</p>
        ) : undefined
      }
      rows={drones.map((d) => {
        const due = d.next_maintenance_due_at ? Math.ceil((Date.parse(d.next_maintenance_due_at) - Date.now()) / 86400_000) : null;
        return {
          id: d.id,
          name: d.name || d.id,
          sub: `${place(d.hub_id)}, ${status(d)}`,
          mark: mark(d),
          battery: d.battery_pct,
          service: due === null ? '—' : due < 0 ? 'overdue' : due === 1 ? '1 day' : `${due} days`,
          serviceSoon: due !== null && due < 3,
          count: d.flights_today ?? 0,
          flyingNow: !!d.current_flight_id,
        };
      })}
      chosen={chosen?.id}
      onPick={(id) => {
        setPicked(id);
        setHolding(false);
        setMessage('');
        reset();
      }}
      weather={{
        limits:
          w && t
            ? (
                [
                  ['Gusts', 'gust_mps', 'm/s'],
                  ['Wind', 'wind_mps', 'm/s'],
                  ['Rain', 'rain_mm_h', 'mm/h'],
                  ['Heat', 'temp_c', '°C'],
                  ['View', 'visibility_km', 'km'],
                ] as const
              ).map(([label, k, unit]) => {
                const least = k === 'visibility_km';
                return { label, value: `${w[k]} ${unit}`, limit: `${least ? 'at least' : 'limit'} ${t[k]}`, over: least ? w[k] < t[k] : w[k] > t[k] };
              })
            : [],
        note: w && t ? 'Checked again every 15 seconds' : safety.isPending ? 'Loading…' : 'Weather unavailable',
      }}
      holds={holds.map((h) => ({
        id: h.id,
        title: h.reason,
        text: h.hub_id ? place(h.hub_id) : 'The whole city',
        onLift: h.type === 'manual' ? () => action.mutate({ path: 'holds/' + h.id, remove: true }) : undefined,
      }))}
      side={
        chosen && (
          <DroneSide
            title={`${chosen.name || chosen.id} ${flying ? 'flies itself' : 'is ' + (chosen.status.startsWith('held') ? 'on hold' : status(chosen))}`}
            text={
              flying
                ? [chosen.current_order_id && `With ${chosen.current_order_id}`, chosen.alt_m != null && `${Math.round(chosen.alt_m)} m high`].filter(Boolean).join(', ') +
                  '. It returns or lands by itself for wind, low battery or a lost signal.'
                : `At ${place(chosen.hub_id)}. You can give commands while it flies.`
            }
            hints={
              flying
                ? {
                    pause: 'It hovers here until you resume it',
                    resume: 'It continues its route',
                    return_to_hub: 'Ends this route and flies home',
                    emergency_land: 'Lands at the nearest safe spot',
                  }
                : undefined
            }
            onCommand={
              flying
                ? (command) => {
                    reset();
                    setHolding(false);
                    setMessage('');
                    setTarget({ id: chosen.id, command, flight: chosen.current_flight_id! });
                  }
                : undefined
            }
            confirm={
              holding ? (
                <ConfirmPanel
                  title={hub ? `Hold ${place(hub)}?` : 'Hold the whole city?'}
                  text="No drone takes off until you lift the hold. Drones in the air finish their flight."
                  reason={{ value: reason, onChange: setReason, note: 'Saved with your name.' }}
                  error={action.error?.message}
                  no="Cancel"
                  yes="Hold"
                  disabled={!reason.trim() || action.isPending}
                  onNo={() => {
                    setHolding(false);
                    reset();
                  }}
                  onYes={() =>
                    action.mutate(
                      { path: 'holds', body: { scope: hub ? 'hub' : 'city', hub_id: hub, reason: reason.trim() } },
                      {
                        onSuccess: () => {
                          setHolding(false);
                          reset();
                        },
                      },
                    )
                  }
                />
              ) : (
                asking && (
                  <ConfirmPanel
                    title={QUESTIONS[asking.command][0](chosen.name || chosen.id)}
                    text={QUESTIONS[asking.command][1]}
                    reason={landing ? { value: reason, onChange: setReason, note: 'Saved with your name. Land works after you type.' } : undefined}
                    error={current ? action.error?.message : 'This flight has changed. Look at the drone again.'}
                    no="Let it fly on"
                    yes={QUESTIONS[asking.command][2]}
                    disabled={!current || action.isPending || (landing && !reason.trim())}
                    onNo={reset}
                    onYes={() =>
                      action.mutate(
                        { path: 'drones/' + asking.id + '/command', body: { action: asking.command, reason: reason.trim() } },
                        {
                          onSuccess: () => {
                            setMessage(`${QUESTIONS[asking.command][2]}: sent to ${chosen.name || chosen.id}.`);
                            reset();
                          },
                        },
                      )
                    }
                  />
                )
              )
            }
          >
            <p role="status" style={{ marginTop: 12, fontSize: 14 }}>
              {message || (!holding && !asking && action.error?.message)}
            </p>
          </DroneSide>
        )
      }
    />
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
      <KiteMode />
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
