import { HubFilter } from '../components/Layout';
import { Link } from 'react-router-dom';
import { KpiBar } from '../components/KpiBar';
import { getOpsOrders } from '../lib/ops';
import { getModes, getSummary, setDrones } from '../lib/dispatch';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, useAuth } from '../lib/auth';
import { LiveMap } from './LiveMap';

import { Empty } from '../components/Scene';
const panel = 'rounded-xl border border-d-line bg-d-panel p-4';
const button =
  'min-h-12 rounded-button border border-d-line bg-d-raised px-4 text-sm hover:text-d-link disabled:opacity-50 motion-safe:active:scale-[.98]';
type Rider = {
  id: string;
  name: string;
  status: string;
  current_orders: string[];
  deliveries_today: number;
};
export function Dispatch({ riders = false }: { riders?: boolean }) {
  const cache = useQueryClient();
  const hub = useAuth((s) => s.hubId);
  const scope = hub ? '?hub_id=' + encodeURIComponent(hub) : '';
  const modes = useQuery({
    queryKey: ['delivery-modes'],
    queryFn: getModes,
    refetchInterval: 30000,
  });
  const list = useQuery({
    queryKey: ['riders', hub],
    queryFn: () => api.get<{ items: Rider[] }>('/api/v1/ops/riders' + scope),
    refetchInterval: 15000,
  });
  const summary = useQuery({
    queryKey: ['dispatch', hub],
    queryFn: () => getSummary(hub),
    refetchInterval: 15000,
  });
  const [confirm, setConfirm] = useState<boolean | null>(null);
  const update = useMutation({
    mutationFn: (enabled: boolean) => setDrones(modes.data!, enabled),
    onSuccess: (data) => {
      cache.setQueryData(['delivery-modes'], data);
      setConfirm(null);
      void cache.invalidateQueries();
    },
  });
  const s = summary.data;

  const orders = useQuery({
    queryKey: ['live-orders', hub],
    queryFn: () =>
      getOpsOrders(
        new URLSearchParams({
          status: 'placed,paid,accepted,packing,ready,in_flight,arrived,on_hold',
          limit: '50',
          ...(hub ? { hub_id: hub } : {}),
        }),
      ),
    refetchInterval: 10000,
  });
  const [expanded, setExpanded] = useState(true);
  const counts = Object.entries(s?.by_mode ?? {});
  const total = counts.reduce((sum, [, v]) => sum + v, 0);
  const colors: Record<string, string> = { bike: '#ffc24d', walk: '#3dd68c', drone: '#9d90ff' };
  let angle = 0;
  const slices = counts.map(([key, v]) => {
    const start = angle;
    angle += (360 * v) / (total || 1);
    return (colors[key] ?? '#5b9bff') + ' ' + start + 'deg ' + angle + 'deg';
  });
  return (
    <section className="flex h-full ops-map min-w-[760px] flex-col text-sm">
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 py-[14px] border-b border-d-line">
        <KpiBar riders={list.data?.items.length} />
        <div className="ml-auto">
          <HubFilter />
        </div>
        <button
          disabled={!modes.data}
          onClick={() => setConfirm(!modes.data?.drones_enabled)}
          className="drone-switch"
          aria-pressed={modes.data?.drones_enabled}
        >
          Drones {modes.data ? (modes.data.drones_enabled ? 'ON' : 'OFF') : 'unavailable'}
          <span />
        </button>
      </header>
      <div className="flex flex-1 min-h-[450px]">
        <aside className="w-[260px] shrink-0 overflow-auto border-r border-d-line p-4 space-y-2.5">
          <h2 className="text-d-muted font-semibold">Live orders</h2>
          {orders.isPending
            ? 'Loading orders…'
            : orders.error
              ? 'Orders unavailable'
              : !orders.data.items.length
                ? <Empty compact scene="carry-bag" title="No active orders" body="New orders show here as they come in." />
                : orders.data.items.map((o) => (
                    <Link
                      key={o.id}
                      to={'/orders?order=' + encodeURIComponent(o.id)}
                      className="block rounded-xl border border-d-line bg-d-panel py-2.5 px-3 text-base hover:border-d-link"
                    >
                      <div className="flex gap-2 justify-between">
                        <strong className="truncate" title={o.id}>
                          {o.id}
                        </strong>
                        <small className={o.hold_reason ? 'text-d-packing' : 'text-d-flight'}>
                          {o.hold_reason
                            ? 'Hold'
                            : o.drone_id || o.mode === 'drone'
                              ? '◆ Drone'
                              : o.mode === 'bike'
                                ? '● Bike'
                                : o.mode === 'walk'
                                  ? '■ Walk'
                                  : ''}
                        </small>
                      </div>
                      <p className="mt-1 text-d-muted text-[13px] truncate first-letter:uppercase">
                        {o.status.replaceAll('_', ' ')} · {o.age_min} min
                      </p>
                    </Link>
                  ))}
        </aside>
        <div className="relative flex-1">
          <LiveMap />
          <aside className="absolute top-4 right-4 max-h-[80%] overflow-auto w-[320px] space-y-3 rounded-2xl border border-d-line bg-d-panel p-4 shadow-xl">
            <div className="flex items-center gap-2">
              <Link className={!riders ? 'tab-on' : ''} to="/dispatch">
                Dispatch today
              </Link>
              <Link className={riders ? 'tab-on' : ''} to="/riders">
                Riders ({list.data?.items.length ?? '—'})
              </Link>
              <button
                className="ml-auto text-lg px-2"
                aria-expanded={expanded}
                aria-label="Toggle details"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? '−' : '+'}
              </button>
            </div>
            {expanded && (
              <>
                {modes.data?.drones_enabled === false && (
                  <p className="text-d-packing">
                    {modes.data.affected_orders} orders moved to bikes
                  </p>
                )}
                {riders ? (
                  <>
                    <h2>Riders ({list.data?.items.length ?? 0})</h2>
                    {list.isPending
                      ? 'Loading riders…'
                      : list.data?.items.length === 0
                        ? <Empty compact scene="bike-rider" title="No riders" body="Riders appear here once they sign in." />
                        : list.data?.items.map((r) => (
                            <div key={r.id} className={panel}>
                              <strong>{r.name}</strong> · {r.status.replaceAll('_', ' ')}
                              <p className="text-d-muted">
                                {r.current_orders.join(' · ') || 'No active orders'}
                              </p>
                              {r.deliveries_today} today
                            </div>
                          ))}
                  </>
                ) : s ? (
                  <>
                    {total > 0 && (
                      <div className="flex items-center gap-6">
                        <div
                          className="ring-chart"
                          style={{
                            background: total
                              ? 'conic-gradient(' + slices.join(',') + ')'
                              : '#24344d',
                          }}
                        >
                          <strong>
                            {total}
                            <small className="block text-xs text-d-muted">orders</small>
                          </strong>
                        </div>
                        <div className="flex-1">
                          {counts.map(([key, v]) => (
                            <p key={key} className="capitalize leading-7">
                              <span style={{ color: colors[key] }}>● </span>
                              {key}
                              <b className="float-right">{v}</b>
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                    <table className="w-full text-left">
                      <caption>Estimated cost and CO₂ · bike baseline</caption>
                      <thead>
                        <tr>
                          <th />
                          <th>Fleet</th>
                          <th>Bike</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(['on_time_pct', 'avg_cost_inr', 'avg_co2_g'] as const).map((k, i) => (
                          <tr key={k} className="h-7">
                            <td>{['On time %', 'Cost ₹', 'CO₂ g'][i]}</td>
                            <td>{s[k] ?? '—'}</td>
                            <td>{s.baseline[k] ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {s.batched_pct}% batched
                  </>
                ) : summary.isPending ? (
                  'Loading dispatch…'
                ) : null}
                {(riders ? list.error : summary.error) && (
                  <p className="text-d-muted">
                    Data unavailable.{' '}
                    <button
                      className="text-d-link"
                      onClick={() => void (riders ? list : summary).refetch()}
                    >
                      Retry
                    </button>
                  </p>
                )}
                <p className="text-xs text-d-muted">Simulated data</p>
              </>
            )}
          </aside>
        </div>
      </div>
      {confirm !== null && (
        <dialog
          className="fixed inset-0 !m-auto w-[480px] space-y-4 rounded-card bg-d-panel p-6 text-d-text backdrop:bg-black/60"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => setConfirm(null)}
        >
          <h2 className="text-xl font-bold">Turn drones {confirm ? 'on' : 'off'}?</h2>
          <p>
            {confirm
              ? 'New orders may use drones where allowed.'
              : 'Open drone orders will be replanned onto bikes. Flights already in progress will finish.'}
          </p>
          {update.error && <p role="alert">{update.error.message}</p>}
          <button className={button} onClick={() => setConfirm(null)}>
            Cancel
          </button>{' '}
          <button
            className="action"
            disabled={update.isPending}
            onClick={() => update.mutate(confirm)}
          >
            Turn drones {confirm ? 'on' : 'off'}
          </button>
        </dialog>
      )}
    </section>
  );
}
