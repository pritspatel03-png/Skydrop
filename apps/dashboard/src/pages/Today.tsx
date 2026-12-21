// S7-FE-03 · S7x-04: yesterday's summary, three live numbers, and "Ask your data". Motion S7-M9, M10.
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@skydrop/shared';
import { api, useAuth } from '../lib/auth';
import { getFleetDrones, getKpis } from '../lib/ops';
import { CountUp } from '../motion/CountUp';
import { AskPanel } from './AskPanel';

type Summary = {
  date: string; headline: string; bullets: string[]; numbers: Record<string, number>; generated_at: string; model: string;
};
const card = 'rounded-xl border border-d-line bg-d-panel p-[14px]';
const CHIPS = [['Orders', 'orders'], ['Late', 'late'], ['Stock-outs', 'stockouts'], ['Holds', 'holds']] as const;

export function Today() {
  const hub = useAuth((s) => s.hubId);
  const [ask, setAsk] = useState(false);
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
        setAsk((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const drones = fleet.data?.items ?? [];
  const flying = drones.filter((d) => ['in_flight_out', 'returning'].includes(d.status)).length;
  const charging = drones.filter((d) => d.status === 'charging' || (d.status === 'idle' && (d.battery_pct ?? 100) < 100)).length;
  const notReady = summary.error instanceof ApiError && summary.error.code === 'NOT_GENERATED_YET';
  const k = kpis.data;

  return (
    <div className="flex h-full min-w-0 text-d-text">
      <div className="min-w-0 flex-1 space-y-[14px] overflow-auto p-5">
        <header className="flex flex-wrap items-center gap-3 xl:pr-64">
          <h1 className="font-head text-xl font-bold">Today</h1>
          <span className="text-[13px] text-d-muted">
            {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
          </span>
          <span className="text-xs text-d-muted">Simulated data</span>
          {!ask && (
            <button className="ml-auto min-h-12 rounded-full border border-d-line bg-d-panel px-4 text-[13px] font-semibold" onClick={() => setAsk(true)}>
              Ask your data <kbd className="ml-2 text-d-muted">Ctrl K</kbd>
            </button>
          )}
        </header>

        <section className={card} aria-busy={summary.isLoading}>
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className="text-base font-bold">Yesterday in one minute</h2>
            {summary.data && (
              <span className="text-xs text-d-muted">
                generated {new Date(summary.data.generated_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })} · numbers checked
              </span>
            )}
          </div>
          {summary.isLoading && (
            <div className="mt-3 space-y-2" role="status" aria-label="Loading summary">
              {[75, 55, 65].map((w) => (
                <div key={w} className="h-4 rounded bg-d-raised motion-safe:animate-pulse" style={{ width: w + '%' }} />
              ))}
            </div>
          )}
          {notReady && <p className="mt-2 text-sm text-d-muted">Yesterday's summary is written after 02:30. It is not ready yet.</p>}
          {summary.isError && !notReady && (
            <p role="alert" className="mt-2 text-sm text-d-hold">
              Could not load the summary. <button className="underline" onClick={() => summary.refetch()}>Try again</button>
            </p>
          )}
          {summary.data && (
            <div className="fade-in">
              <p className="mt-2 text-lg font-bold">{summary.data.headline}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {summary.data.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                {CHIPS.map(([label, key]) => (
                  <span key={key} className="rounded-full bg-d-raised px-2.5 py-1 text-xs font-bold tabular-nums text-d-muted">
                    {label} <CountUp to={summary.data.numbers[key] ?? 0} startAt={0} duration={400} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {kpis.isError && <p role="alert" className="text-sm text-d-hold">Could not load today's numbers.</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          {([
            ['Orders today', k ? <CountUp to={k.orders_total} /> : '—', k ? `${k.delivered} delivered` : ''],
            ['On time', k?.on_time_pct != null ? <><CountUp to={k.on_time_pct} />%</> : '—', 'delivered orders'],
            ['Drones flying', fleet.data ? `${flying} of ${drones.length}` : '—', fleet.data ? `${charging} charging` : ''],
          ] as const).map(([label, value, sub]) => (
            <div key={label} className={card}>
              <p className="text-xs text-d-muted">{label}</p>
              <p className="text-[26px] font-bold tabular-nums">{value}</p>
              <p className="text-xs text-d-delivered">{sub}</p>
            </div>
          ))}
        </div>
      </div>
      {ask && <AskPanel close={() => setAsk(false)} />}
    </div>
  );
}
