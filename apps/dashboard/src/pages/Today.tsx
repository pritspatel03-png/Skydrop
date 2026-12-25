// S7-FE-03 · S7x-04: yesterday's summary, the drones now, and "Ask your data".
import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@skydrop/shared';
import { TodayView, type TodayDrone } from '../components/design/S7x04';
import { api, useAuth } from '../lib/auth';
import { getFleetDrones, getKpis } from '../lib/ops';
import { AskPanel } from './AskPanel';

type Summary = {
  date: string; headline: string; bullets: string[]; numbers: Record<string, number>; generated_at: string; model: string;
};
const FLYING = ['in_flight_out', 'returning'];
const words = (status: string) => status.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
const plural = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;

export function Today() {
  const hub = useAuth((s) => s.hubId);
  const input = useRef<HTMLInputElement>(null);
  const summary = useQuery({
    queryKey: ['summary'],
    queryFn: () => api.get<Summary>('/api/v1/ops/summaries/daily'),
    retry: false,
  });
  const kpis = useQuery({ queryKey: ['today-kpis', hub], queryFn: () => getKpis(null, hub), refetchInterval: 15000 });
  const fleet = useQuery({ queryKey: ['fleet', hub], queryFn: () => getFleetDrones(hub), refetchInterval: 10000 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const drones = (fleet.data?.items ?? []).map((d): TodayDrone & { order: number } => {
    const flying = FLYING.includes(d.status);
    const charging = d.status === 'charging' || (d.status === 'idle' && (d.battery_pct ?? 100) < 100);
    return {
      id: d.id,
      name: d.name,
      mark: flying ? 'flying' : charging ? 'charging' : 'ready',
      sub: flying ? (d.status === 'returning' ? 'Flying home' : 'Flying') : charging ? (d.battery_pct == null ? 'Charging' : `Charging, ${Math.round(d.battery_pct)}%`) : d.status === 'idle' ? 'Ready' : words(d.status),
      battery: d.battery_pct,
      order: flying ? 0 : charging ? 1 : 2,
    };
  });
  drones.sort((a, b) => a.order - b.order);
  const flying = drones.filter((d) => d.mark === 'flying').length;

  const s = summary.data;
  const n = s?.numbers;
  const onTime = n?.delivered ? Math.round((100 * (n.delivered - (n.late ?? 0))) / n.delivered) : null;
  const notReady = summary.error instanceof ApiError && summary.error.code === 'NOT_GENERATED_YET';
  const k = kpis.data;

  return (
    <TodayView
      when={new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
      figure={onTime === null ? undefined : `${onTime}%`}
      sentence={
        summary.isPending
          ? 'Loading yesterday’s summary…'
          : notReady
            ? 'Yesterday’s summary is written after 02:30. It is not ready yet.'
            : !s
              ? 'Yesterday’s summary could not be loaded.'
              : onTime === null
                ? s.headline
                : `on time yesterday. ${n!.late ? `${n!.late} of ${plural(n!.delivered, 'order')} came late.` : 'No order came late.'}`
      }
      middle={
        s ? (
          <div style={{ minHeight: 100, marginTop: 14, maxWidth: 780, fontSize: 15, lineHeight: '23px' }}>
            {onTime !== null && <p className="s">{s.headline}</p>}
            <ul style={{ marginTop: 6 }}>
              {s.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ) : (
          summary.isError &&
          !notReady && (
            <button role="alert" className="lk" style={{ fontSize: 15 }} onClick={() => void summary.refetch()}>
              Try again
            </button>
          )
        )
      }
      rows={
        n
          ? [
              { label: 'Orders', text: `${plural(n.orders ?? 0, 'order')}${n.cancelled ? `, ${n.cancelled} cancelled` : ''}`, link: ['See orders', '/orders'] },
              { label: 'Stock-outs', text: n.stockouts ? `${plural(n.stockouts, 'item')} at zero when this was written` : 'None', link: ['See stock', '/stock'] },
              { label: 'Holds', text: n.holds ? plural(n.holds, 'hold') : 'None', link: ['See fleet', '/fleet'] },
            ]
          : []
      }
      note={s && `Written at ${new Date(s.generated_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} from stored numbers only.`}
      now={
        fleet.isPending
          ? 'Loading the drones…'
          : fleet.isError
            ? 'The drones could not be loaded. Trying again.'
            : drones.length
              ? `Right now, ${flying} of ${plural(drones.length, 'drone')} ${flying === 1 ? 'is' : 'are'} flying`
              : 'This hub has no drones'
      }
      drones={drones}
      orders={
        kpis.isError
          ? 'Today’s orders could not be loaded. Trying again.'
          : k
            ? `${plural(k.orders_total, 'order')} so far today. ${k.delivered} delivered` + (k.on_time_pct == null ? '.' : `, ${Math.round(k.on_time_pct)}% of them on time.`)
            : 'Loading today’s orders…'
      }
      ask={<AskPanel input={input} />}
    />
  );
}
