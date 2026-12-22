import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HeatGrid } from '../components/insights/HeatGrid';
import { ForecastChart } from '../components/insights/ForecastChart';
import { StaffingCard } from '../components/insights/StaffingCard';
import { SimulatedBadge } from '../components/insights/SimulatedBadge';
import { MetricChip, ScopeSwitch } from '../components/insights/tiles';
import { DarkEmptyState, JobWarningBanner } from '../components/insights/banners';
import { DroneLoader } from '../motion/DroneLoader';
import { getDemandForecast, getStaffing, runNightlyJob, HUBS } from '../lib/insights';
import { useAuth } from '../lib/auth';
import { Empty } from '../components/Scene';

// IST calendar date (YYYY-MM-DD) and an IST midnight ISO for the API window.
function istYmd(d = new Date()): string {
  return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}
const istMidnight = (ymd: string) => `${ymd}T00:00:00+05:30`;
const nextDay = (ymd: string) =>
  istYmd(new Date(new Date(`${ymd}T00:00:00+05:30`).getTime() + 86400_000));

const isNoForecast = (q: { isError: boolean; error: unknown }) =>
  q.isError && (q.error as { code?: string })?.code === 'NO_FORECAST_YET';

// S3-FE-05: WHAT TIME to have more drones ready.
export function PeakTime() {
  const role = useAuth((s) => s.user?.role);
  const [sel, setSel] = useState('city'); // 'city' or a hub id

  const scope: 'city' | 'hub' = sel === 'city' ? 'city' : 'hub';
  const hubId = sel === 'city' ? undefined : sel;
  const today = istYmd();
  const from = istMidnight(today);
  const to = istMidnight(nextDay(today));

  const forecast = useQuery({
    queryKey: ['demand-forecast', scope, hubId, today],
    queryFn: () => getDemandForecast({ scope, hub_id: hubId, from, to }),
    retry: false,
  });
  const staffing = useQuery({
    queryKey: ['staffing', hubId ?? 'city', today],
    queryFn: () => getStaffing({ date: today, hub_id: hubId }),
    retry: false,
  });

  const scopeOptions = [
    { value: 'city', label: 'City' },
    ...HUBS.map((h) => ({ value: h.value, label: h.label })),
  ];

  function runJob() {
    void runNightlyJob(['demand']).then(() => {
      void forecast.refetch();
      void staffing.refetch();
    });
  }

  const m = forecast.data?.metrics;
  const peakBlock = [...(staffing.data?.blocks ?? [])].sort(
    (a, b) => b.forecast_orders - a.forecast_orders,
  )[0];
  const hourly = forecast.data?.series ?? [];
  const metrics = [
    ['Peak block', peakBlock ? peakBlock.from + '–' + peakBlock.to : '—'],
    [
      'Expected orders today',
      hourly.length ? Math.round(hourly.reduce((a, p) => a + p.predicted, 0)) : '—',
    ],
    [
      'Needed at peak',
      peakBlock
        ? peakBlock.suggested_drones + ' drones · ' + peakBlock.suggested_operators + ' operators'
        : '—',
    ],
    [
      'Error reduction vs baseline',
      m?.baseline_mae && m.mae != null ? Math.round(100 * (1 - m.mae / m.baseline_mae)) + '%' : '—',
    ],
  ];
  return (
    <div className="flex h-full flex-col overflow-auto">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-d-line px-5 py-3">
        <h1 className="font-head text-lg font-bold text-d-text">Peak time</h1>
        <ScopeSwitch options={scopeOptions} value={sel} onChange={setSel} />
        <SimulatedBadge />
        {m ? (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <MetricChip label="Model error" value={`${m.mape ?? '—'}%`} good />
            <MetricChip label="vs baseline" value={`${m.baseline_mape ?? '—'}%`} />
            <MetricChip label="MAE" value={m.mae ?? '—'} />
          </div>
        ) : null}
      </div>

      {isNoForecast(forecast) ? (
        <div className="p-4">
          <JobWarningBanner
            message="No forecast yet. Run the nightly ML job to build the peak-time model."
            canRun={role === 'admin'}
            onRun={runJob}
          />
        </div>
      ) : forecast.isError ? (
        <DarkEmptyState
          title="Could not load the forecast"
          body="The insights API did not respond. Check the ML service and try again."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 px-5 pt-2">
            {metrics.map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-d-line bg-d-panel px-3.5 py-3 xl:h-[82px]"
              >
                <p className="text-xs text-d-muted">{label}</p>
                <strong className="text-xl">{value}</strong>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-[14px] px-5 py-3 xl:grid-cols-2">
            {/* Weekday × hour heatmap */}
            <section className="rounded-xl border border-d-line bg-d-panel p-4">
              <h2 className="mb-2 font-head text-base font-bold text-d-text">
                Busy hours by weekday
              </h2>
              {forecast.data ? (
                <HeatGrid values={forecast.data.heatmap.values} />
              ) : (
                <DroneLoader size={40} />
              )}
            </section>

            {/* Next 24h forecast */}
            <section className="order-first xl:col-span-2 xl:min-h-[284px] rounded-xl border border-d-line bg-d-panel p-4">
              <h2 className="mb-2 font-head text-base font-bold text-d-text">Next 24 hours</h2>
              {forecast.data ? (
                <ForecastChart width={1294} height={204} series={forecast.data.series} />
              ) : (
                <DroneLoader size={40} />
              )}
              <p className="mt-2 text-[12px] text-d-muted">
                Dashed line = forecast · band = 80% range · dots = actual (past hours)
              </p>
            </section>

            {/* Staffing per 4-hour block */}
            <section className="rounded-xl border border-d-line bg-d-panel p-4">
              <h2 className="mb-2 font-head text-base font-bold text-d-text">Suggested staffing</h2>
              {isNoForecast(staffing) || !staffing.data?.blocks?.length ? (
                <Empty compact scene="hub-roof" title={`No staffing suggestion for ${today}`} body="It appears once the forecast has run." />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {staffing.data.blocks.map((b, i) => (
                    <StaffingCard
                      key={i}
                      block={{
                        ...b,
                        peak: peakBlock != null && b.forecast_orders === peakBlock.forecast_orders,
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
