import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { HexDemandMap } from '../components/insights/HexDemandMap';
import { HourSlider } from '../components/insights/HourSlider';
import { TopAreasList } from '../components/insights/TopAreasList';
import { SimulatedBadge } from '../components/insights/SimulatedBadge';
import { DarkEmptyState, JobWarningBanner } from '../components/insights/banners';
import { heatColor } from '../lib/heatScale';
import { getHotspots, runNightlyJob, HUBS } from '../lib/insights';
import { useAuth } from '../lib/auth';

function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// S3-FE-04: WHERE demand is highest, and how it moves through the day.
export function Demand() {
  const qc = useQueryClient();
  const role = useAuth((s) => s.user?.role);
  const today = new Date();
  const [dateTo, setDateTo] = useState(ymd(today));
  const [dateFrom, setDateFrom] = useState(ymd(new Date(today.getTime() - 30 * 86400_000)));
  const [hubId, setHubId] = useState('');
  const [hour, setHour] = useState(19);
  const [allDay, setAllDay] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [showClusters, setShowClusters] = useState(false);

  const params = { date_from: dateFrom, date_to: dateTo, hub_id: hubId || undefined };
  const effectiveHour = allDay ? undefined : hour;

  // Prefetch all 24 hours + all-day so moving the slider updates in <500 ms (AC #1).
  useEffect(() => {
    for (let h = 0; h < 24; h++) {
      void qc.prefetchQuery({
        queryKey: ['hotspots', dateFrom, dateTo, hubId, h],
        queryFn: () => getHotspots({ ...params, hour: h }),
        staleTime: 5 * 60_000,
      });
    }
    void qc.prefetchQuery({
      queryKey: ['hotspots', dateFrom, dateTo, hubId, 'all'],
      queryFn: () => getHotspots({ ...params }),
      staleTime: 5 * 60_000,
    });
  }, [dateFrom, dateTo, hubId]);

  const query = useQuery({
    queryKey: ['hotspots', dateFrom, dateTo, hubId, effectiveHour ?? 'all'],
    queryFn: () => getHotspots({ ...params, hour: effectiveHour }),
    placeholderData: (prev) => prev,
    staleTime: 5 * 60_000,
  });

  const data = query.data;
  const noForecast = query.isError && (query.error as { code?: string })?.code === 'NO_FORECAST_YET';

  function onHour(hRaw: number) {
    setAllDay(false);
    setHour(((hRaw % 24) + 24) % 24);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-d-line px-4 py-3">
        <h1 className="font-head text-lg font-bold text-d-text">Demand</h1>
        <span className="text-[13px] text-d-muted">Where orders come from</span>
        <div className="ml-auto flex items-center gap-2">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text" />
          <span className="text-d-muted">→</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text" />
          <select value={hubId} onChange={(e) => setHubId(e.target.value)}
            className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text">
            <option value="">All hubs</option>
            {HUBS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
          </select>
          <SimulatedBadge />
        </div>
      </div>

      {noForecast ? (
        <div className="p-4">
          <JobWarningBanner
            message="No hotspot run yet. Run the nightly ML job to populate the map."
            canRun={role === 'admin'}
            onRun={() => runNightlyJob(['hotspots']).then(() => query.refetch())}
          />
        </div>
      ) : query.isError ? (
        <DarkEmptyState title="Could not load demand" body="The insights API did not respond. Check the ML service and try again." />
      ) : (
        <div className="relative flex min-h-0 flex-1">
          {/* Map + slider overlay */}
          <div className="relative min-h-0 flex-1 p-3">
            <HexDemandMap
              cells={(data?.cells ?? []).map((c) => ({ h3: c.h3, orders: c.orders, intensity: c.intensity }))}
              clusters={data?.clusters ?? []}
              showClusters={showClusters}
            />
            <div className="pointer-events-none absolute inset-x-6 bottom-6 flex justify-center">
              <div className="pointer-events-auto flex items-center gap-4 rounded-card bg-d-panel/95 px-4 py-3 shadow-lg backdrop-blur">
                <button
                  onClick={() => setAllDay((v) => !v)}
                  className={`h-8 rounded-lg px-3 text-[13px] font-semibold ${allDay ? 'bg-d-raised text-d-text' : 'text-d-muted hover:text-d-text'}`}
                >
                  All day
                </button>
                <div className={allDay ? 'pointer-events-none opacity-40' : ''} style={{ minWidth: 460 }}>
                  <HourSlider
                    hour={hour}
                    playing={playing && !allDay}
                    onHour={onHour}
                    onTogglePlay={() => { setAllDay(false); setPlaying((p) => !p); }}
                  />
                </div>
              </div>
            </div>
            {/* Legend */}
            <div className="absolute bottom-6 left-6 rounded-card bg-d-panel/95 px-3 py-2 text-[12px] text-d-muted backdrop-blur">
              <div className="mb-1">Orders per hex</div>
              <div className="flex items-center gap-2">
                low
                <span className="h-2 w-28 rounded-full"
                  style={{ background: `linear-gradient(90deg, ${heatColor(0)}, ${heatColor(0.5)}, ${heatColor(1)})` }} />
                high
              </div>
            </div>
          </div>

          {/* Side panel */}
          <aside className="w-80 overflow-auto border-l border-d-line p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-head text-base font-bold text-d-text">Top 5 hotspots</h2>
              {query.isFetching ? <span className="text-[12px] text-d-muted">updating…</span> : null}
            </div>
            <p className="mb-3 text-[12px] text-d-muted">{allDay ? 'All day' : `${String(hour).padStart(2, '0')}:00`}</p>
            <TopAreasList areas={(data?.top_areas ?? []).slice(0, 5)} />
            <label className="mt-5 flex cursor-pointer items-center gap-2 text-[14px] text-d-text">
              <input type="checkbox" checked={showClusters} onChange={(e) => setShowClusters(e.target.checked)} className="accent-d-marigold" />
              Show clusters
            </label>
          </aside>
        </div>
      )}
    </div>
  );
}
