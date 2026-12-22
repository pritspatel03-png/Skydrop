import { HubFilter } from '../components/Layout';
import { prefersReduced } from '../motion';
import { OrderControls } from './Fleet';
import { ACTIONS, RiskChip, RiskPanel } from './Risk';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { formatIST } from '@skydrop/shared';
import { getOpsOrders, getOrder, getTimeline, type OpsOrder } from '../lib/ops';
import { useAuth } from '../lib/auth';
import { useWs } from '../lib/useWs';
import { Empty } from '../components/Scene';

// Human age from minutes: 45m · 6h · 11d (synthetic history is days old).
function fmtAge(min: number): string {
  if (min < 60) return `${min}m`;
  if (min < 1440) return `${Math.floor(min / 60)}h`;
  return `${Math.floor(min / 1440)}d`;
}

const STATUSES = [
  'placed',
  'paid',
  'accepted',
  'packing',
  'ready',
  'in_flight',
  'arrived',
  'delivered',
  'cancelled',
  'failed',
  'on_hold',
];
const STATUS_COLOR: Record<string, string> = {
  placed: 'bg-d-placedBg text-d-placed',
  paid: 'bg-d-placedBg text-d-placed',
  accepted: 'bg-d-placedBg text-d-placed',
  packing: 'bg-d-packingBg text-d-packing',
  ready: 'bg-d-packingBg text-d-packing',
  in_flight: 'bg-d-flightBg text-d-flight',
  arrived: 'bg-d-deliveredBg text-d-delivered',
  delivered: 'bg-d-deliveredBg text-d-delivered',
  cancelled: 'bg-d-raised text-d-muted',
  failed: 'bg-d-holdBg text-d-hold',
  on_hold: 'bg-d-holdBg text-d-hold',
};

const col = createColumnHelper<OpsOrder>();
const columns = [
  col.accessor('id', {
    header: 'Order',
    cell: (c) => <span className="font-mono text-xs">{c.getValue()}</span>,
  }),
  col.accessor('created_at', {
    header: 'Created',
    cell: (c) => <span className="whitespace-nowrap">{formatIST(c.getValue())}</span>,
  }),
  col.accessor('age_min', { header: 'Age', cell: (c) => fmtAge(c.getValue()) }),
  col.accessor('status', {
    header: 'Status',
    cell: (c) => (
      <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLOR[c.getValue()] ?? ''}`}>
        {c.getValue()}
      </span>
    ),
  }),
  col.display({
    id: 'customer',
    header: 'Customer',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-d-muted">
        {row.original.new_user ? 'New user · ' : ''}••• {row.original.phone_last4 ?? '—'}
      </span>
    ),
  }),
  col.accessor('payment_method', {
    header: 'Payment',
    cell: (c) => (c.getValue() === 'demo' ? 'Demo payment' : c.getValue() ? 'Card' : '—'),
  }),
  col.accessor('risk_level', {
    header: 'Risk',
    cell: ({ row }) => <RiskChip level={row.original.risk_level} confirmed={row.original.risk_confirmed} />,
  }),
  col.accessor('suggested_action', {
    header: 'Suggested',
    cell: (c) => <span className="text-d-muted">{ACTIONS[c.getValue() ?? 'NONE'] ?? '—'}</span>,
  }),
  col.accessor('priority', { header: 'Pri', cell: (c) => (c.getValue() ? '⚡' : '') }),
  col.accessor('hub_name', { header: 'Hub' }),
  col.accessor('drop_point_name', { header: 'Drop point' }),
  col.accessor('total_weight_g', { header: 'Weight', cell: (c) => `${c.getValue()} g` }),
  col.accessor('drone_id', {
    header: 'Drone',
    cell: (c) => <span className="font-mono text-xs">{c.getValue() ?? '—'}</span>,
  }),
  col.accessor('eta_at', {
    header: 'ETA',
    cell: (c) => (c.getValue() ? new Date(c.getValue()!).toLocaleTimeString() : '—'),
  }),
  col.accessor('hold_reason', {
    header: 'Hold',
    cell: (c) => <span className="text-d-hold">{c.getValue() ?? ''}</span>,
  }),
];

export function Orders() {
  const [params, setParams] = useSearchParams();
  const hubId = useAuth((s) => s.hubId);
  const [filters, setFilters] = useState(false);
  const [risk, setRisk] = useState('');
  const [openId, setOpenId] = useState<string | null>(params.get('order'));

  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';

  const query = useQuery({
    queryKey: ['ops-orders', status, q, from, to, hubId],
    queryFn: () => {
      const p = new URLSearchParams();
      if (status) p.set('status', status);
      if (q) p.set('q', q);
      if (from) p.set('from', from);
      if (to) p.set('to', to);
      if (hubId) p.set('hub_id', hubId);
      p.set('limit', '50');
      return getOpsOrders(p);
    },
    refetchInterval: 10_000,
  });
  useWs(['ops'], () => query.refetch());

  function toggleStatus(s: string) {
    const set = new Set(status ? status.split(',') : []);
    if (set.has(s)) set.delete(s);
    else set.add(s);
    const next = new URLSearchParams(params);
    if (set.size) next.set('status', [...set].join(','));
    else next.delete('status');
    setParams(next, { replace: true });
  }
  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const selected = status ? new Set(status.split(',')) : new Set<string>();
  const counts = query.data?.counts_by_status ?? {};

  const [sorting, setSorting] = useState<SortingState>([]);
  // shortcut: filters the loaded page of 50; make it a query parameter when ops need older risky orders.
  const data = useMemo(
    () => (query.data?.items ?? []).filter((o) => !risk || o.risk_level === risk),
    [query.data, risk],
  );
  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="flex h-full">
      <div className="flex-1 overflow-auto p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="font-head text-xl font-bold mr-auto">Orders</h1>
          <span className="rounded-lg bg-d-raised px-2.5 py-1 text-xs font-bold text-d-muted">Simulated data</span>
          <HubFilter />
          <select
            aria-label="Filter by risk"
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
            className="min-h-12 rounded-full border border-d-line bg-d-panel px-4 text-xs"
          >
            <option value="">Risk: all</option>
            <option value="high">Risk: high</option>
            <option value="medium">Risk: medium</option>
            <option value="low">Risk: low</option>
          </select>

          <button
            aria-expanded={filters}
            onClick={() => setFilters(!filters)}
            className="rounded-full border border-d-line bg-d-panel px-4 py-2 text-xs"
          >
            {params.size ? 'Filters · ' + params.size : 'Filters'}
          </button>
        </div>
        {filters && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => toggleStatus(s)}
                className={`rounded-full px-2 py-1 text-xs ${selected.has(s) ? 'ring-2 ring-d-marigold' : ''} ${STATUS_COLOR[s] ?? 'bg-d-raised text-d-muted'}`}
              >
                {s} {counts[s] != null ? `(${counts[s]})` : ''}
              </button>
            ))}
            <input
              className="ml-auto rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text placeholder:text-d-muted/60"
              placeholder="order id / phone last 4"
              defaultValue={q}
              onBlur={(e) => setParam('q', e.target.value.trim())}
            />
            <input
              type="date"
              className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text"
              value={from.slice(0, 10)}
              onChange={(e) =>
                setParam('from', e.target.value ? `${e.target.value}T00:00:00Z` : '')
              }
            />
            <input
              type="date"
              className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text"
              value={to.slice(0, 10)}
              onChange={(e) => setParam('to', e.target.value ? `${e.target.value}T23:59:59Z` : '')}
            />
          </div>
        )}

        <div className="overflow-auto rounded-xl">
          <table className="w-full overflow-hidden rounded-xl ring-1 ring-d-line bg-d-panel text-left text-sm">
            <thead className="h-11 border-b border-d-line text-xs text-d-muted">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((h) => (
                    <th
                      key={h.id}
                      className="cursor-pointer select-none px-2 py-1 hover:text-d-text"
                      onClick={h.column.getToggleSortingHandler()}
                    >
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      {{ asc: ' ▲', desc: ' ▼' }[h.column.getIsSorted() as string] ?? ''}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  data-order={row.original.id}
                  key={row.id}
                  className="h-12 cursor-pointer border-t border-d-rowLine hover:bg-white/5"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setOpenId(row.original.id);
                  }}
                  onClick={() => setOpenId(row.original.id)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      data-field={String(cell.column.columnDef.header)}
                      key={cell.id}
                      className="px-2 py-1"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {query.isLoading && <p role="status" className="mt-6 text-center text-d-muted">Loading orders…</p>}
        {query.isError && <p role="alert" className="mt-6 text-center text-d-hold">Could not load orders. Retrying…</p>}
        {query.data && data.length === 0 && (
          <Empty scene="carry-bag" title="No orders match these filters" body="Clear a filter or pick another day." />
        )}
      </div>

      {openId && (
        <OrderDrawer
          hub={data.find((r) => r.id === openId)?.hub_id ?? hubId}
          id={openId}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

function OrderDrawer({
  id,
  hub,
  onClose,
}: {
  id: string;
  hub: string | null;
  onClose: () => void;
}) {
  const order = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id) });
  const timeline = useQuery({ queryKey: ['timeline', id], queryFn: () => getTimeline(id) });
  return (
    <div className="drawer-in fixed inset-y-0 right-0 z-30 shadow-[0_0_0_100vw_rgba(5,10,18,.7)] w-[420px] max-w-full shrink-0 overflow-auto border-l border-d-line bg-d-panel p-5">
      <div className="flex items-center justify-between">
        <h2 className="min-w-0 break-all font-head text-base font-bold text-d-text">{id}</h2>
        <button aria-label="Close drawer" className="text-d-muted" onClick={onClose}>
          ✕
        </button>
      </div>
      {order.data && <p className="mt-1 text-sm text-d-text">{order.data.status_label}</p>}
      <RiskPanel id={id} />
      <OrderControls
        key={id}
        id={id}
        hub={hub}
        status={order.data?.status}
        onAssigned={() => {
          onClose();
          if (!prefersReduced())
            document
              .querySelector('[data-order="' + CSS.escape(id) + '"]')
              ?.animate([{ backgroundColor: '#234370' }, { backgroundColor: 'transparent' }], {
                duration: 600,
              });
        }}
      />
      <h3 className="mt-4 h-11 border-b border-d-line text-xs text-d-muted">Timeline</h3>
      <ol className="mt-2 space-y-2">
        {timeline.data?.items.map((e, i) => (
          <li key={i} className="text-sm text-d-text">
            <span className="font-medium">{e.status}</span>
            <span className="ml-2 text-d-muted">{new Date(e.at).toLocaleString()}</span>
            {e.note && <div className="text-xs text-d-muted">{e.note}</div>}
          </li>
        ))}
      </ol>
      {/* shortcut: route preview mini-map omitted; add a MapLibre static view when design is final */}
    </div>
  );
}
