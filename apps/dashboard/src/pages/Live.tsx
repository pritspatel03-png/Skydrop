// The live map: open orders by arrival, and turning drones off. RO-02, RO-03.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { HubFilter } from '../components/Layout';
import { DronesOffView, LiveMapView, OffPlan, OrderTimes, type Mark, type TimedOrder } from '../components/design/RO02';
import { useAuth } from '../lib/auth';
import { getFleetFlights, getKpis, getOpsOrders, type OpsOrder } from '../lib/ops';
import { useWs } from '../lib/useWs';
import { LiveMap } from './LiveMap';
import { getModes, getSummary, setDrones } from '../lib/dispatch';

const OPEN = 'placed,paid,accepted,packing,ready,in_flight,arrived,on_hold';
const words = (s: string) => s.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
const time = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : '';

const mark = (o: OpsOrder): Mark =>
  o.status === 'on_hold' ? 'held' : o.mode === 'bike' ? 'bike' : o.mode === 'walk' ? 'walk' : o.status === 'in_flight' ? 'flying' : 'ready';

export function Live() {
  const cache = useQueryClient();
  const hub = useAuth((s) => s.hubId);
  const [asking, setAsking] = useState(false);
  const modes = useQuery({ queryKey: ['delivery-modes'], queryFn: getModes, refetchInterval: 30000 });
  const kpis = useQuery({ queryKey: ['kpis', hub], queryFn: () => getKpis(null, hub), refetchInterval: 10000 });
  const summary = useQuery({ queryKey: ['dispatch', hub], queryFn: () => getSummary(hub), refetchInterval: 15000, enabled: asking });
  const flights = useQuery({ queryKey: ['flights', hub], queryFn: () => getFleetFlights(null), refetchInterval: 10000, enabled: asking });
  const orders = useQuery({
    queryKey: ['live-orders', hub],
    queryFn: () => getOpsOrders(new URLSearchParams({ status: OPEN, limit: '50', ...(hub ? { hub_id: hub } : {}) })),
    refetchInterval: 10000,
  });
  useWs(['ops'], () => {
    void kpis.refetch();
    void orders.refetch();
  });
  const update = useMutation({
    mutationFn: (on: boolean) => setDrones(modes.data!, on),
    onSuccess: (data) => {
      cache.setQueryData(['delivery-modes'], data);
      setAsking(false);
      void cache.invalidateQueries();
    },
  });

  const now = orders.dataUpdatedAt || Date.now();
  const items = orders.data?.items ?? [];
  const rows: TimedOrder[] = items
    .map((o) => {
      const held = o.status === 'on_hold';
      const arrives = !held && o.eta_at ? (Date.parse(o.eta_at) - now) / 60000 : undefined;
      return {
        id: o.id,
        to: '/orders?order=' + encodeURIComponent(o.id),
        detail: `${words(o.status)}, ${o.drop_point_name}`,
        mark: mark(o),
        held,
        arrives,
        late: arrives === undefined ? (held ? 'on hold' : 'no time yet') : undefined,
      };
    })
    .sort((a, b) => Number(b.held) - Number(a.held) || (a.arrives ?? 1e6) - (b.arrives ?? 1e6));
  const held = items.find((o) => o.status === 'on_hold');
  const heldCount = items.filter((o) => o.status === 'on_hold').length;
  const on = modes.data?.drones_enabled ?? true;
  const map = <LiveMap bare />;
  const drones = { on, disabled: !modes.data, onToggle: () => setAsking(true) };
  const k = kpis.data;

  if (asking && modes.data) {
    const flying = flights.data?.items ?? [];
    const waiting = items.filter((o) => o.mode === 'drone' && !['in_flight', 'arrived'].includes(o.status));
    const s = summary.data;
    const by = s?.by_mode ?? {};
    const total = Object.values(by).reduce((n, v) => n + v, 0);
    const n = (v: number | null | undefined, unit: string, front = '') => (v == null ? 'unknown' : `${front}${v}${unit}`);
    return (
      <DronesOffView
        drones={{ ...drones, onToggle: () => setAsking(false) }}
        map={map}
        note="Preview. Nothing has changed yet."
        today={
          s && {
            title: `${total} orders today: ${by.drone ?? 0} by drone, ${by.bike ?? 0} by bike, ${by.walk ?? 0} on foot`,
            modes: { drone: by.drone ?? 0, bike: by.bike ?? 0, walk: by.walk ?? 0 },
            rows: [
              ['On time', n(s.on_time_pct, '%'), n(s.baseline.on_time_pct, '%')],
              ['Cost of one order', n(s.avg_cost_inr, '', '₹'), n(s.baseline.avg_cost_inr, '', '₹')],
              ['CO₂ of one order', n(s.avg_co2_g, ' g'), n(s.baseline.avg_co2_g, ' g')],
              ['Orders that share a trip', n(s.batched_pct, '%'), '0%'],
            ],
          }
        }
        ask={{
          kicker: on ? 'Turn drones off?' : 'Turn drones on?',
          title: !on
            ? 'New orders may fly again, where it is allowed.'
            : flights.data && !flying.length
              ? 'Nothing is flying now. New orders go by bike or on foot.'
              : `${flights.data ? `The ${flying.length} ${flying.length === 1 ? 'drone' : 'drones'} in the air finish first.` : 'Drones in the air finish first.'} Then nothing flies.`,
          text: on ? 'Open drone orders are planned again, by bike.' : 'Orders already given to a rider stay with the rider.',
          plan: flights.isError ? (
            <p role="alert" className="bad" style={{ padding: '20px 0' }}>
              Could not load the flights.
            </p>
          ) : (
            on && (
              <OffPlan
                flying={flying.map((f) => ({ id: f.drone_id, detail: `Order ${f.order_id}`, time: f.eta_at ? `Delivers ${time(f.eta_at)}` : words(f.phase ?? 'flying') }))}
                waiting={waiting.map((o) => ({ id: o.id, detail: o.drop_point_name, time: 'Goes by bike' }))}
              />
            )
          ),
          facts: on ? ['Each drone finishes its delivery.', 'This is for every hub.'] : ['This is for every hub.'],
          error: update.error?.message,
          keep: on ? 'Keep drones on' : 'Keep drones off',
          cancel: () => setAsking(false),
          confirm: { label: on ? 'Turn drones off' : 'Turn drones on', disabled: update.isPending, onClick: () => update.mutate(!on) },
        }}
      />
    );
  }

  return (
    <LiveMapView
      clock={`${new Date(now).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}, ${time(new Date(now).toISOString())}`}
      headline={
        orders.isPending
          ? 'Loading open orders…'
          : orders.isError
            ? 'Orders could not be loaded.'
            : `${items.length} open ${items.length === 1 ? 'order' : 'orders'}. ${heldCount ? `${heldCount === 1 ? `${held!.id} is` : `${heldCount} are`} on hold.` : 'Nothing is on hold.'}`
      }
      drones={drones}
      tools={<HubFilter />}
      map={map}
      legend={[['flying', 'Flying'], ['home', 'Coming home'], ['charging', 'Charging'], ['held', 'Held'], ['ready', 'Ready'], ['locker', 'Drop point']]}
      board={{
        title: 'When will they arrive?',
        sub: k ? `${k.orders_total} orders today, ${k.delivered} delivered${k.on_time_pct == null ? '' : `, ${k.on_time_pct}% on time`}.` : kpis.isError ? 'Totals unavailable.' : 'Loading totals…',
        body: orders.isError ? (
          <p role="alert" style={{ padding: 24, fontSize: 14 }}>
            Orders unavailable.{' '}
            <button className="lk" onClick={() => void orders.refetch()}>
              Try again
            </button>
          </p>
        ) : orders.data && !rows.length ? (
          <p role="status" className="dm" style={{ padding: 24, fontSize: 14 }}>
            No open orders. New ones show here as they come in.
          </p>
        ) : (
          <OrderTimes rows={rows} now={now} />
        ),
      }}
      next={
        held && {
          title: `${held.id} is on hold`,
          text: held.hold_reason ?? 'No reason was saved.',
          actions: (
            <Link className="mb" to={'/orders?order=' + encodeURIComponent(held.id)} style={{ width: 250, height: 48, borderRadius: 12, fontSize: 15 }}>
              Open the order
            </Link>
          ),
        }
      }
    />
  );
}
