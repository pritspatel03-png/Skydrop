import { HubFilter } from '../components/Layout';
import { Link, useLocation } from 'react-router-dom';
import { KpiBar } from '../components/KpiBar';
import { getOpsOrders } from '../lib/ops';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, useAuth } from '../lib/auth';
import { HUBS } from '../lib/insights';
import { LiveMap } from './LiveMap';
import { motion } from 'motion/react';
import { useReducedMotion } from '../motion';
import { Empty } from '../components/Scene';
const panel = 'rounded-xl border border-d-line bg-d-panel p-4';
const button =
  'min-h-12 rounded-button border border-d-line bg-d-raised px-4 text-sm hover:text-d-link disabled:opacity-50 motion-safe:active:scale-[.98]';
type Item = {
  hub_id?: string;
  product_id: string;
  name: string;
  on_hand: number;
  forecast_7d: number;
  days_of_cover: number;
  suggested_restock: number;
  risk: string;
};
type StockData = {
  top10?: Pick<Item, 'hub_id' | 'name' | 'forecast_7d' | 'product_id'>[];
  items: Item[];
  metrics: { wape: number; baseline_wape: number };
};
function download(rows: Item[]) {
  const fields: (keyof Item)[] = [
    'hub_id',
    'name',
    'on_hand',
    'forecast_7d',
    'days_of_cover',
    'suggested_restock',
    'risk',
  ];
  const csv = [
    fields.join(','),
    ...rows.map((row) =>
      fields
        .map(
          (k) =>
            '"' +
            String(row[k])
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(','),
    ),
  ].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'stock.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function Stock() {
  const hub = useAuth((s) => s.hubId);
  const reduced = useReducedMotion();
  const [risk, setRisk] = useState('');
  const q = useQuery({
    queryKey: ['stock', hub],
    queryFn: () =>
      api.get<StockData>(
        '/api/v1/insights/stock-forecast' + (hub ? '?hub_id=' + encodeURIComponent(hub) : ''),
      ),
  });
  const items = q.data?.items ?? [];
  const rows = items
    .filter((i) => !risk || i.risk === risk)
    .sort((a, b) => a.days_of_cover - b.days_of_cover);
  const top =
    q.data?.top10 ?? [...items].sort((a, b) => b.forecast_7d - a.forecast_7d).slice(0, 10);
  return (
    <section className="space-y-4 p-5 text-sm">
      <header className="flex items-center gap-3 flex-wrap">
        <h1 className="font-head text-xl font-bold">Stock forecast</h1>
        <span className="text-d-muted">Simulated data</span>
        <div className="ml-auto">
          <HubFilter />
        </div>
        <button className={button} disabled={!rows.length} onClick={() => download(rows)}>
          Export CSV
        </button>
      </header>
      {q.isPending ? (
        'Loading forecast…'
      ) : q.error ? (
        <p role="alert">{q.error.message}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 min-h-[88px]">
            {[
              [
                'Error (WAPE)',
                q.data.metrics?.wape == null || q.data.metrics.baseline_wape == null
                  ? '—'
                  : Math.round(q.data.metrics.wape * 100) +
                    '% vs simple ' +
                    Math.round(q.data.metrics.baseline_wape * 100) +
                    '%',
              ],
              ['Stock-out risk', items.filter((i) => i.risk === 'stockout_risk').length],
              ['Low', items.filter((i) => i.risk === 'low').length],
              [
                'Suggested restock today',
                items.reduce((n, i) => n + i.suggested_restock, 0) + ' units',
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className={
                  panel + (label === 'Stock-out risk' && Number(value) > 0 ? ' !border-d-hold' : '')
                }
              >
                <p className="text-d-muted">{label}</p>
                <strong className="text-[26px]">{value}</strong>
              </div>
            ))}
          </div>
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className={panel + ' stock-items min-w-0 overflow-auto'}>
              <div className="flex gap-2 items-center mb-3 flex-wrap">
                <h2 className="font-head font-bold text-base mr-2">Items</h2>
                {['', 'stockout_risk', 'low', 'ok'].map((r, i) => (
                  <button
                    key={r}
                    className={button + (risk === r ? ' !border-d-link' : '')}
                    aria-pressed={risk === r}
                    onClick={() => setRisk(r)}
                  >
                    {['All', 'Stock-out risk', 'Low', 'OK'][i]}{' '}
                    {r ? items.filter((item) => item.risk === r).length : items.length}
                  </button>
                ))}
              </div>
              <table className="w-full text-left">
                <thead className="text-xs text-d-muted">
                  <tr className="h-7">
                    {[
                      'Product',
                      'Hub',
                      'Available',
                      'Need in 7 d',
                      'Lasts ↑',
                      'Risk',
                      'Restock',
                    ].map((t) => (
                      <th key={t}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((i) => (
                    <tr
                      key={(i.hub_id ?? '') + i.product_id}
                      className="h-[46px] border-b border-d-line"
                    >
                      <td data-field="Product">{i.name}</td>
                      <td data-field="Hub" className="text-d-muted">
                        {HUBS.find((h) => h.value === (i.hub_id ?? hub))?.label ?? hub}
                      </td>
                      <td data-field="Available">{i.on_hand}</td>
                      <td data-field="Next 7 days">{i.forecast_7d}</td>
                      <td
                        data-field="Days of cover"
                        className={
                          i.risk === 'stockout_risk' ? 'text-d-hold font-semibold' : 'font-semibold'
                        }
                      >
                        {i.days_of_cover} d
                      </td>

                      <td
                        data-field="Risk"
                        className={
                          i.risk === 'ok'
                            ? 'text-d-delivered'
                            : i.risk === 'low'
                              ? 'text-d-packing'
                              : 'text-d-hold'
                        }
                      >
                        <span
                          className={
                            'rounded-full px-2 py-1 text-xs font-semibold ' +
                            (i.risk === 'ok'
                              ? 'bg-d-deliveredBg'
                              : i.risk === 'low'
                                ? 'bg-d-packingBg'
                                : 'bg-d-holdBg')
                          }
                        >
                          {i.risk === 'stockout_risk'
                            ? 'Stock-out risk'
                            : i.risk === 'ok'
                              ? 'OK'
                              : 'Low'}
                        </span>
                      </td>
                      <td data-field="Restock">{i.suggested_restock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && <Empty compact scene="bottle" title="No matching products" body="Try a different search or hub." />}
            </div>
            <aside className={panel + ' !pt-3.5'}>
              <strong className="block mb-2.5 text-base leading-5">Top 10 by 7-day forecast</strong>
              {top.map((i, n) => (
                <div
                  key={(i.hub_id ?? '') + i.product_id}
                  className="grid h-8 grid-cols-[120px_1fr_32px] items-center gap-2 text-[13px]"
                >
                  <span className="truncate" title={i.name}>
                    {i.name}
                  </span>{' '}
                  <span className="order-last text-right">{i.forecast_7d}</span>
                  <motion.div
                    initial={reduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : n * 0.04 }}
                    className="h-2.5 origin-left rounded-full bg-d-link"
                    style={{ width: (100 * i.forecast_7d) / Math.max(1, top[0].forecast_7d) + '%' }}
                  />
                </div>
              ))}
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
type Modes = {
  drones_enabled: boolean;
  bike_batch_max: number;
  walk_max_km: number;
  replan_interval_s: number;
  affected_orders: number;
};
type Rider = {
  id: string;
  name: string;
  status: string;
  current_orders: string[];
  deliveries_today: number;
};
type Stats = { on_time_pct: number; avg_cost_inr: number; avg_co2_g: number };
type Summary = Stats & { baseline: Stats; by_mode: Record<string, number>; batched_pct: number };
export function Dispatch({ riders = false }: { riders?: boolean }) {
  const cache = useQueryClient();
  const hub = useAuth((s) => s.hubId);
  const scope = hub ? '?hub_id=' + encodeURIComponent(hub) : '';
  const endpoint = '/api/v1/ops/settings/delivery-modes';
  const modes = useQuery({
    queryKey: ['delivery-modes'],
    queryFn: () => api.get<Modes>(endpoint),
    refetchInterval: 30000,
  });
  const list = useQuery({
    queryKey: ['riders', hub],
    queryFn: () => api.get<{ items: Rider[] }>('/api/v1/ops/riders' + scope),
    refetchInterval: 15000,
  });
  const summary = useQuery({
    queryKey: ['dispatch', hub],
    queryFn: () => api.get<Summary>('/api/v1/ops/dispatch/summary' + scope),
    refetchInterval: 15000,
  });
  const [confirm, setConfirm] = useState<boolean | null>(null);
  const update = useMutation({
    mutationFn: (enabled: boolean) => {
      const { bike_batch_max, walk_max_km, replan_interval_s } = modes.data!;
      return api.request<Modes>(endpoint, {
        method: 'PUT',
        body: { drones_enabled: enabled, bike_batch_max, walk_max_km, replan_interval_s },
      });
    },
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
  const comparison = useLocation().pathname === '/';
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
              {comparison ? (
                <Link to="/dispatch" className="font-head text-base font-bold hover:text-d-link">
                  Dispatch comparison
                </Link>
              ) : (
                <>
                  <Link className={!riders ? 'tab-on' : ''} to="/dispatch">
                    Dispatch today
                  </Link>
                  <Link className={riders ? 'tab-on' : ''} to="/riders">
                    Riders ({list.data?.items.length ?? '—'})
                  </Link>
                </>
              )}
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
                    {!comparison && (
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
