// S3-FE-04 · RO-05: where demand is highest, and how it moves through the day.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { HexDemandMap } from '../components/insights/HexDemandMap';
import { cellColor, cellSteps, DemandView, type Hour } from '../components/design/RO05';
import { getDemandForecast, getHotspots, HUBS, runNightlyJob } from '../lib/insights';
import { useAuth } from '../lib/auth';

const ymd = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const noRun = (e: unknown) => (e as { code?: string } | null)?.code === 'NO_FORECAST_YET';
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
/** The hour in IST; the sample data sends "7:00". */
const istHour = (ts: string) => (/^\d+:/.test(ts) ? parseInt(ts, 10) : Number(new Date(ts).toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })) % 24);

export function Demand() {
  const cache = useQueryClient();
  const role = useAuth((s) => s.user?.role);
  const [dateTo, setDateTo] = useState(ymd(new Date()));
  const [dateFrom, setDateFrom] = useState(ymd(new Date(Date.now() - 30 * 86400_000)));
  const [hubId, setHubId] = useState('');
  const [hour, setHour] = useState<number | null>(19);
  const [playing, setPlaying] = useState(false);
  const [showClusters, setShowClusters] = useState(false);

  const load = (h: number | null) => ({
    queryKey: ['hotspots', dateFrom, dateTo, hubId, h ?? 'all'],
    queryFn: () => getHotspots({ date_from: dateFrom, date_to: dateTo, hub_id: hubId || undefined, hour: h ?? undefined }),
    staleTime: 5 * 60_000,
  });
  const query = useQuery({ ...load(hour), placeholderData: (prev) => prev });
  const today = ymd(new Date());
  const day = useQuery({
    queryKey: ['demand-forecast', hubId ? 'hub' : 'city', hubId || undefined, today],
    queryFn: () => getDemandForecast({ scope: hubId ? 'hub' : 'city', hub_id: hubId || undefined, from: `${today}T00:00:00+05:30`, to: `${today}T23:59:59+05:30` }),
    retry: false,
  });

  // Load the next hour before it is shown, and step through the day while playing.
  useEffect(() => {
    if (hour === null) return;
    const warm = window.setTimeout(() => void cache.prefetchQuery(load((hour + 1) % 24)), 350);
    const step = playing ? window.setTimeout(() => setHour((hour + 1) % 24), 700) : undefined;
    return () => {
      window.clearTimeout(warm);
      window.clearTimeout(step);
    };
  }, [hour, playing, dateFrom, dateTo, hubId]);

  const data = query.data;
  const cells = data?.cells ?? [];
  const steps = cellSteps(Math.max(0, ...cells.map((c) => c.orders)));
  const areas = data?.top_areas ?? [];
  const top = areas.slice(0, 3);
  const hours: Hour[] = day.data
    ? day.data.series.map((p) => ({ hour: istHour(p.ts), orders: p.actual, low: p.lower, high: p.upper }))
    : Array.from({ length: 24 }, (_, h) => ({ hour: h, orders: null }));

  return (
    <DemandView
      headline={
        query.isError
          ? noRun(query.error)
            ? 'No demand map yet'
            : 'The demand map could not be loaded'
          : !data
            ? 'Loading the demand map…'
            : top.length
              ? `${list(top.map((a) => a.name))} make ${Math.round(top.reduce((n, a) => n + a.share_pct, 0))}% of the orders`
              : 'No orders in these days'
      }
      tools={
        <>
          <span className="flex items-center gap-1">
            <input className="pick" type="date" aria-label="From date" value={dateFrom} max={dateTo} onChange={(e) => e.target.value && setDateFrom(e.target.value)} />
            to
            <input className="pick" type="date" aria-label="To date" value={dateTo} min={dateFrom} onChange={(e) => e.target.value && setDateTo(e.target.value)} />
          </span>
          <select className="pick" aria-label="Demand hub" value={hubId} onChange={(e) => setHubId(e.target.value)}>
            <option value="">All hubs</option>
            {HUBS.map((h) => (
              <option key={h.value} value={h.value}>
                {h.label}
              </option>
            ))}
          </select>
        </>
      }
      map={
        <>
          <HexDemandMap cells={cells.map((c) => ({ h3: c.h3, orders: c.orders, intensity: c.intensity, color: cellColor(c.orders, steps) }))} clusters={data?.clusters ?? []} showClusters={showClusters} />
          {query.isError && (
            <div role="alert" className="absolute" style={{ left: 24, top: 24, maxWidth: 420, padding: 20, borderRadius: 12, background: '#0A1320', fontSize: 14, lineHeight: '21px' }}>
              <p>{noRun(query.error) ? 'The map is made by a job that runs at night. It has not finished yet.' : 'The numbers did not arrive. Try again in a moment.'}</p>
              {noRun(query.error) ? (
                role === 'admin' && (
                  <button className="mb" style={{ marginTop: 14, padding: '0 18px' }} onClick={() => void runNightlyJob(['hotspots']).then(() => query.refetch())}>
                    Run it now
                  </button>
                )
              ) : (
                <button className="lk" style={{ marginTop: 10 }} onClick={() => void query.refetch()}>
                  Try again
                </button>
              )}
            </div>
          )}
        </>
      }
      legend={{ title: hour === null ? 'Orders in one cell, all day' : `Orders in one cell, ${String(hour).padStart(2, '0')}:00`, steps }}
      hours={hours}
      counted="came in today"
      chosen={hour}
      playing={playing}
      onPlay={() => {
        if (hour === null) setHour(new Date().getHours());
        setPlaying(!playing);
      }}
      onHour={(h) => {
        setPlaying(false);
        setHour(h);
      }}
      side={{
        title: 'Where the orders come from',
        text: day.isError ? 'There is no forecast for today, so the hours below the map are empty.' : undefined,
        areas: areas.slice(0, 9).map((a) => ({ name: a.name, share: `${a.share_pct}% of all`, orders: a.orders })),
        more: (
          <>
            <label className="flex cursor-pointer items-center gap-3" style={{ minHeight: 32, fontSize: 14 }}>
              <input type="checkbox" checked={showClusters} onChange={(e) => setShowClusters(e.target.checked)} style={{ width: 18, height: 18, accentColor: '#8FBAFF' }} />
              Circle the busiest places
            </label>
            <Link to="/hub-planner" className="lk" style={{ display: 'inline-block', marginTop: 10, fontSize: 14 }}>
              See them in Hub planner
            </Link>
          </>
        ),
      }}
    />
  );
}
