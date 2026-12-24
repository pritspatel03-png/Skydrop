// The order list with its risk check (S7x-05), and one order (RO-04).
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { HubFilter } from '../components/Layout';
import { RouteMap } from '../components/RouteMap';
import { Battery, OrdersView, OrderView, RiskSide, Search, type Mode, type OrderRow, type Way } from '../components/design/RO04';
import type { Mark } from '../components/design/RO02';
import { api, useAuth } from '../lib/auth';
import { confirmRisk, getFleetDrones, getOpsOrder, getOpsOrders, getOrder, getTimeline, type OpsOrder } from '../lib/ops';
import { useWs } from '../lib/useWs';

const STATUSES = ['placed', 'paid', 'accepted', 'packing', 'ready', 'in_flight', 'arrived', 'delivered', 'cancelled', 'failed', 'on_hold'];
const ACTIONS: Record<string, string> = { CALL_TO_CONFIRM: 'Call first', ASK_PREPAY: 'Ask to pay', NONE: 'Check' };
const REASONS: Record<string, string> = {
  NEW_USER: 'First order from this phone',
  CASH_ON_DELIVERY: 'Demo payment, like cash',
  PIN_TEXT_MISMATCH: 'Pin far from the typed address',
  LATE_NIGHT: 'Placed late at night',
  REPEAT_CANCELLATIONS: 'Cancelled orders before',
  UNUSUAL_VALUE: 'Unusual order value',
  MANY_ORDERS_TODAY: 'Many orders today',
  UNUSUAL_PATTERN: 'Unusual ordering pattern',
};
const words = (s: string) => s.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
const time = (iso: string | number) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
const rupees = (paise: number) => '₹' + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const mode = (m?: string | null): Mode | null => (m === 'drone' || m === 'bike' || m === 'walk' ? m : null);
const needsCheck = (o: OpsOrder) => !o.risk_confirmed && (o.risk_level === 'high' || o.risk_level === 'medium');

const toRow = (o: OpsOrder): OrderRow => ({
  id: o.id,
  time: o.age_min < 1440 ? time(o.created_at) : day(o.created_at),
  who: (o.new_user ? 'New, ' : '') + (o.phone_last4 ? 'ends ' + o.phone_last4 : '—'),
  place: o.drop_point_name,
  size: `${o.total_weight_g} g`,
  mode: mode(o.mode ?? (o.drone_id ? 'drone' : null)),
  note: needsCheck(o) ? (ACTIONS[o.suggested_action ?? 'NONE'] ?? 'Check') : words(o.status),
});

export function Orders() {
  const [params, setParams] = useSearchParams();
  const hubId = useAuth((s) => s.hubId);
  const open = params.get('order');
  const [filters, setFilters] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const status = params.get('status') ?? '';
  const q = params.get('q') ?? '';
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const risk = params.get('risk') ?? '';

  const query = useQuery({
    queryKey: ['ops-orders', status, q, from, to, hubId],
    queryFn: () => {
      const p = new URLSearchParams({ limit: '50' });
      for (const [k, v] of Object.entries({ status, q, from, to, hub_id: hubId ?? '' })) if (v) p.set(k, v);
      return getOpsOrders(p);
    },
    refetchInterval: 10_000,
  });
  useWs(['ops'], () => query.refetch());

  function setParam(key: string, value: string, replace = true) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace });
  }
  const picks = new Set(status ? status.split(',') : []);
  function toggleStatus(s: string) {
    if (!picks.delete(s)) picks.add(s);
    setParam('status', [...picks].join(','));
  }

  // shortcut: filters the loaded page of 50; make it a query parameter when ops need older risky orders.
  const all = (query.data?.items ?? []).filter((o) => !risk || o.risk_level === risk);
  if (open) return <OneOrder key={open} id={open} hub={all.find((o) => o.id === open)?.hub_id ?? hubId} />;

  const check = all.filter(needsCheck);
  const clear = all.filter((o) => !needsCheck(o));
  const chosen = check.find((o) => o.id === picked) ?? check[0];
  const counts = query.data?.counts_by_status ?? {};
  const used = ['status', 'from', 'to', 'risk'].filter((k) => params.get(k)).length + (hubId ? 1 : 0);

  return (
    <OrdersView
      search={
        <>
          <button type="button" className="ob" aria-expanded={filters} onClick={() => setFilters(!filters)}>
            {used ? `Filters, ${used} on` : 'Filters'}
          </button>
          <Search key={q} value={q} onSearch={(v) => v !== q && setParam('q', v)} />
        </>
      }
      filters={
        filters && (
          <div className="flex flex-wrap items-center gap-2" style={{ padding: '4px 24px 12px' }}>
            {STATUSES.map((s) => (
              <button key={s} type="button" className="ob" aria-pressed={picks.has(s)} style={picks.has(s) ? { background: '#24344D', borderColor: '#E8EEF7' } : undefined} onClick={() => toggleStatus(s)}>
                {words(s)}
                {counts[s] != null && ` ${counts[s]}`}
              </button>
            ))}
            <HubFilter />
            <select aria-label="Filter by risk" className="ob" style={{ background: '#0A1320' }} value={risk} onChange={(e) => setParam('risk', e.target.value)}>
              <option value="">Any risk</option>
              <option value="high">High risk</option>
              <option value="medium">Medium risk</option>
              <option value="low">Low risk</option>
            </select>
            <input type="date" aria-label="From day" className="ob" style={{ background: '#0A1320' }} value={from.slice(0, 10)} onChange={(e) => setParam('from', e.target.value && `${e.target.value}T00:00:00Z`)} />
            <input type="date" aria-label="To day" className="ob" style={{ background: '#0A1320' }} value={to.slice(0, 10)} onChange={(e) => setParam('to', e.target.value && `${e.target.value}T23:59:59Z`)} />
          </div>
        )
      }
      headline={
        query.isPending ? 'Loading orders…' : query.isError ? 'Orders could not be loaded' : check.length ? `${check.length} ${check.length === 1 ? 'order needs' : 'orders need'} a check` : 'No order needs a check'
      }
      check={check.map(toRow)}
      clear={{ title: `${clear.length} clear`, rows: clear.map(toRow) }}
      chosen={chosen?.id}
      onOpen={(id) => (check.some((o) => o.id === id) ? setPicked(id) : setParam('order', id, false))}
      message={
        query.isPending ? (
          <span />
        ) : query.isError ? (
          <p role="alert" style={{ padding: '0 24px', fontSize: 14 }}>
            <button className="lk" onClick={() => void query.refetch()}>
              Try again
            </button>
          </p>
        ) : !all.length ? (
          <p role="status" className="dm" style={{ padding: '0 24px', fontSize: 14 }}>
            No orders match these filters. Clear a filter or pick another day.
          </p>
        ) : undefined
      }
      side={chosen && <Risk key={chosen.id} order={chosen} onOpen={() => setParam('order', chosen.id, false)} />}
    />
  );
}

// S7-FE-07: a check for a person; it never blocks or cancels.
function Risk({ order, onOpen }: { order: OpsOrder; onOpen: () => void }) {
  const client = useQueryClient();
  const detail = useQuery({ queryKey: ['ops-order', order.id], queryFn: () => getOpsOrder(order.id) });
  const confirm = useMutation({
    mutationFn: () => confirmRisk(order.id),
    onSuccess: (next) => {
      client.setQueryData(['ops-order', order.id], next);
      void client.invalidateQueries({ queryKey: ['ops-orders'] });
    },
  });
  const d = detail.data;
  const pay = d?.risk?.suggested_action === 'ASK_PREPAY';
  return (
    <RiskSide
      id={order.id}
      title={pay ? 'Ask to pay first' : 'Call before dispatch'}
      text={
        <>
          <button className="lk" onClick={onOpen}>
            {order.id}
          </button>
          {d ? `, ${d.items_count} ${d.items_count === 1 ? 'item' : 'items'}` : ''}, {order.payment_method === 'demo' ? 'demo payment' : 'card'}. Customer ends {order.phone_last4 ?? '—'}, placed at {time(order.created_at)}.
        </>
      }
      reasons={(d?.risk?.details ?? []).map((r) => ({ label: REASONS[r.code] ?? words(r.code.toLowerCase()), points: r.points / 100 }))}
      score={d?.risk ? d.risk.score.toFixed(2) : detail.isError ? 'Could not load' : detail.isPending ? 'Loading…' : 'None'}
      ask={pay ? undefined : 'Ask: is the address right, and will someone be there?'}
      actions={
        <div className="w-full">
          <button className="mb w-full" style={{ height: 52, borderRadius: 12, fontSize: 16 }} disabled={!d || confirm.isPending} onClick={() => confirm.mutate()}>
            {confirm.isPending ? 'Saving…' : 'Mark confirmed'}
          </button>
          {confirm.isError && (
            <p role="alert" className="bad" style={{ marginTop: 10 }}>
              Could not save. Try again.
            </p>
          )}
        </div>
      }
      foot={`Model ${d?.risk?.model_version ?? 'risk'}, trained on simulated orders`}
    />
  );
}

const DRONE_WORDS: Record<string, [Mark, string]> = {
  idle: ['ready', 'Ready'],
  charging: ['charging', 'Charging'],
  returning: ['home', 'Coming home'],
  in_flight_return: ['home', 'Coming home'],
  in_flight_out: ['flying', 'Flying'],
};

function OneOrder({ id, hub }: { id: string; hub: string | null }) {
  const client = useQueryClient();
  const order = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id), refetchInterval: 15_000 });
  const timeline = useQuery({ queryKey: ['timeline', id], queryFn: () => getTimeline(id), refetchInterval: 15_000 });
  const o = order.data;
  const hubId = o?.hub?.id ?? hub;
  const fleet = useQuery({ queryKey: ['fleet', hubId], queryFn: () => getFleetDrones(hubId), refetchInterval: 10_000 });
  const [chosen, setChosen] = useState<string | null>(null);
  const [holding, setHolding] = useState(false);
  const [reason, setReason] = useState('');
  const act = useMutation({
    mutationFn: ({ name, body }: { name: 'hold' | 'release' | 'reassign'; body: object }) => api.post(`/api/v1/ops/orders/${id}/${name}`, body),
    onSuccess: () => {
      setHolding(false);
      setChosen(null);
      void client.invalidateQueries();
    },
  });

  const now = order.dataUpdatedAt || Date.now();
  const editable = !!o && ['paid', 'accepted', 'packing', 'ready'].includes(o.status);
  const wait = o?.battery_wait;
  const ways: Way[] = [];
  if (editable) {
    for (const d of fleet.data?.items ?? []) {
      const [mark, word] = DRONE_WORDS[d.status] ?? ['held', words(d.status)];
      const waits = wait?.drone_name === d.name ? wait : null;
      const healthy = !d.health || d.health === 'ok';
      ways.push({
        id: d.id,
        title: d.name,
        sub: `${healthy ? word : 'Health check needed'}${d.battery_pct == null ? '' : `, ${d.battery_pct}%`}`,
        mark: healthy ? mark : 'held',
        disabled: !healthy || d.status !== 'idle',
        leaves: waits ? Date.parse(waits.takeoff_at) : undefined,
        arrives: waits ? [Date.parse(waits.arrive_from), Date.parse(waits.arrive_to)] : undefined,
      });
    }
    ways.sort((a, b) => Number(!!b.arrives) - Number(!!a.arrives) || Number(!!a.disabled) - Number(!!b.disabled));
    if (wait) ways.splice(1, 0, { id: 'bike', title: 'By bike', sub: 'If a drone cannot go', mark: 'bike', disabled: true, arrives: [now + wait.bike_range_min[0] * 60000, now + wait.bike_range_min[1] * 60000] });
  }
  const promise = o?.estimate?.promise_by;
  const headline = !o ? (order.isError ? 'This order could not be loaded' : 'Loading the order…') : wait ? `It waits ${wait.wait_min} ${wait.wait_min === 1 ? 'minute' : 'minutes'} for ${wait.drone_name} to charge` : o.status_label;
  const text = wait
    ? `It can leave at ${wait.needed_pct}% and arrives ${time(wait.arrive_from)} to ${time(wait.arrive_to)}.${promise ? ` The promise was ${time(promise)}.` : ''}`
    : [o?.drop_point?.name && `To ${o.drop_point.name}.`, promise && `Promised by ${time(promise)}.`, o?.rider_name && `${o.rider_name} takes it.`].filter(Boolean).join(' ');
  const events = timeline.data?.items ?? o?.timeline ?? [];

  return (
    <OrderView
      id={id}
      headline={headline}
      text={text}
      actions={
        o?.status === 'on_hold' ? (
          <button className="ob" style={{ height: 40, fontSize: 14 }} disabled={act.isPending} onClick={() => act.mutate({ name: 'release', body: {} })}>
            Release order
          </button>
        ) : (
          editable && (
            <button className="ob" style={{ height: 40, fontSize: 14 }} aria-expanded={holding} onClick={() => setHolding(!holding)}>
              Hold order
            </button>
          )
        )
      }
      ways={{ list: ways, chosen, onChoose: setChosen, now, none: ways.length ? undefined : editable ? (fleet.isError ? 'Drones could not be loaded' : 'No drone at this hub') : o ? 'The way it goes can no longer change' : '' }}
      act={
        (holding || chosen || act.isError || order.isError) && (
          <div className="flex flex-wrap items-center gap-3" style={{ padding: '10px 24px 0' }}>
            {holding && (
              <form
                className="flex items-center gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  act.mutate({ name: 'hold', body: { reason: reason.trim() } });
                }}
              >
                <input autoFocus aria-label="Reason for the hold" placeholder="Reason for the hold" value={reason} onChange={(e) => setReason(e.target.value)} style={{ width: 320, height: 40, borderRadius: 10, background: '#18263B', padding: '0 14px', fontSize: 14 }} />
                <button className="mb" style={{ padding: '0 18px' }} disabled={!reason.trim() || act.isPending}>
                  Hold it
                </button>
              </form>
            )}
            {chosen && (
              <button className="mb" style={{ padding: '0 18px' }} disabled={act.isPending} onClick={() => act.mutate({ name: 'reassign', body: { drone_id: chosen } })}>
                Give it to {ways.find((w) => w.id === chosen)?.title}
              </button>
            )}
            {act.isError && (
              <p role="alert" className="bad">
                {act.error.message}
              </p>
            )}
            {order.isError && (
              <button className="lk" onClick={() => void order.refetch()}>
                Try again
              </button>
            )}
          </div>
        )
      }
      map={o ? <RouteMap hub={o.hub ?? { location: {} }} drop={o.drop_point ?? { location: {} }} /> : null}
      wait={wait ? { title: 'Why it waits', body: <Battery pct={wait.battery_pct} needed={wait.needed_pct} /> } : undefined}
      inside={
        o?.items && o.totals
          ? {
              items: o.items.map((i) => [`${i.qty} × ${i.name}`, rupees(i.qty * i.unit_price_paise)]),
              note: `With ${rupees(o.totals.delivery_fee_paise + o.totals.priority_fee_paise)} delivery`,
              total: rupees(o.totals.total_paise),
            }
          : undefined
      }
      steps={events.map((e) => ({ title: words(e.status), sub: 'note' in e ? (e.note ?? undefined) : undefined, time: time(e.at), done: true }))}
    />
  );
}
