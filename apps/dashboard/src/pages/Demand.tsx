import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { HexDemandMap } from '../components/insights/HexDemandMap';
import { HourSlider } from '../components/insights/HourSlider';
import { TopAreasList } from '../components/insights/TopAreasList';
import { SimulatedBadge } from '../components/insights/SimulatedBadge';
import { DarkEmptyState, JobWarningBanner } from '../components/insights/banners';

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

  // Prioritize the requested hour and warm only the next playback frame.
  useEffect(() => {
    if (allDay) return;
    const next = (hour + 1) % 24;
    const timer = window.setTimeout(() => {
      void qc.prefetchQuery({
        queryKey: ['hotspots', dateFrom, dateTo, hubId, next],
        queryFn: () => getHotspots({ ...params, hour: next }),
        staleTime: 5 * 60_000,
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [dateFrom, dateTo, hubId, hour, allDay, qc]);

  const query = useQuery({
    queryKey: ['hotspots', dateFrom, dateTo, hubId, effectiveHour ?? 'all'],
    queryFn: () => getHotspots({ ...params, hour: effectiveHour }),
    placeholderData: (prev) => prev,
    staleTime: 5 * 60_000,
  });

  const data = query.data;
  const noForecast =
    query.isError && (query.error as { code?: string })?.code === 'NO_FORECAST_YET';

  function onHour(hRaw: number) {
    setAllDay(false);
    setHour(((hRaw % 24) + 24) % 24);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-d-line px-5 py-4">
        <h1 className="font-head text-xl font-bold text-d-text">Demand hotspots</h1>

        <div className="ml-auto flex items-center gap-2">
          <input
            type="date"
            aria-label="From date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text"
          />
          <span className="text-d-muted">→</span>
          <input
            type="date"
            aria-label="To date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text"
          />
          <select
            aria-label="Demand hub"
            value={hubId}
            onChange={(e) => setHubId(e.target.value)}
            className="rounded-button border border-d-line bg-d-raised px-2 py-1 text-sm text-d-text"
          >
            <option value="">All hubs</option>
            {HUBS.map((h) => (
              <option key={h.value} value={h.value}>
                {h.label}
              </option>
            ))}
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
        <DarkEmptyState
          scene="drone-side"
          title="Could not load demand"
          body="The insights API did not respond. Check the ML service and try again."
        />
      ) : (
        <div className="relative flex min-h-0 min-w-[800px] flex-1">
          {/* Map + slider overlay */}
          <div className="relative min-h-0 flex-1">
            <HexDemandMap
              cells={(data?.cells ?? []).map((c) => ({
                h3: c.h3,
                orders: c.orders,
                intensity: c.intensity,
              }))}
              clusters={data?.clusters ?? []}
              showClusters={showClusters}
            />
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
              <div className="time-controls pointer-events-auto flex w-full items-center gap-4 rounded-xl border border-d-line bg-d-panel/95 px-4 py-2 shadow-lg backdrop-blur">
                <button
                  onClick={() => setAllDay((v) => !v)}
                  className={`h-12 rounded-lg px-3 text-[13px] font-semibold ${allDay ? 'bg-d-raised text-d-text' : 'text-d-muted hover:text-d-text'}`}
                >
                  All day
                </button>
                <div className={allDay ? 'pointer-events-none opacity-40' : ''} style={{ flex: 1 }}>
                  <HourSlider
                    hour={hour}
                    playing={playing && !allDay}
                    onHour={onHour}
                    onTogglePlay={() => {
                      setAllDay(false);
                      setPlaying((p) => !p);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Side panel */}
          <aside className="w-[260px] overflow-auto border-l border-d-line p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-head text-base font-bold text-d-text">
                Top hotspots{!allDay && ' at ' + (hour % 12 || 12) + (hour >= 12 ? ' PM' : ' AM')}
              </h2>
              {query.isFetching ? (
                <span className="text-[12px] text-d-muted">updating…</span>
              ) : null}
            </div>
            <p className="sr-only mb-3 text-[12px] text-d-muted">
              {allDay ? 'All day' : `${String(hour).padStart(2, '0')}:00`}
            </p>
            <TopAreasList areas={(data?.top_areas ?? []).slice(0, 5)} />
            <label className="mt-5 flex cursor-pointer items-center gap-2 text-[14px] text-d-text">
              <input
                type="checkbox"
                checked={showClusters}
                onChange={(e) => setShowClusters(e.target.checked)}
                className="accent-d-marigold"
              />
              Show clusters
            </label>
          </aside>
        </div>
      )}
    </div>
  );
}
