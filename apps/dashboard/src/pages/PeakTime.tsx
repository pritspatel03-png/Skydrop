// S3-FE-05 · RO-06, RO-07: what time to have more drones ready.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { PeakFailedView, PeakView, plural, type Block, type HourRange } from '../components/design/RO06';
import { scenes } from '../components/design/scenes-ro07';
import { Svg } from '../components/design/Svg';
import { getDemandForecast, getStaffing, HUBS, runNightlyJob } from '../lib/insights';
import { useAuth } from '../lib/auth';

const IST = 'Asia/Kolkata';
const ymd = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: IST });
const clock = (d = new Date()) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: IST });
const hh = (h: number) => String(h % 24).padStart(2, '0') + ':00';
/** The hour in IST; the sample data sends "7:00". */
const istHour = (ts: string) => (/^\d+:/.test(ts) ? parseInt(ts, 10) : parseInt(clock(new Date(ts)), 10));
const noForecast = (e: unknown) => (e as { code?: string } | null)?.code === 'NO_FORECAST_YET';
const range = (p: HourRange) => `${Math.floor(p.low)} to ${Math.floor(p.high)}`;

export function PeakTime() {
  const go = useNavigate();
  const role = useAuth((s) => s.user?.role);
  const [hub, setHub] = useState('');
  const today = ymd();
  const next = ymd(new Date(Date.now() + 86400_000));

  const forecast = useQuery({
    queryKey: ['demand-forecast', hub ? 'hub' : 'city', hub || undefined, today],
    queryFn: () => getDemandForecast({ scope: hub ? 'hub' : 'city', hub_id: hub || undefined, from: `${today}T00:00:00+05:30`, to: `${today}T23:59:59+05:30` }),
    retry: false,
  });
  const staffing = useQuery({ queryKey: ['staffing', hub || 'city', today], queryFn: () => getStaffing({ date: today, hub_id: hub || undefined }), retry: false });
  const run = useMutation({
    mutationFn: () => runNightlyJob(['demand']),
    onSuccess: () => {
      void forecast.refetch();
      void staffing.refetch();
    },
  });

  const now = clock();
  const at = parseInt(now, 10) + parseInt(now.slice(3), 10) / 60;

  if (forecast.isError) {
    const none = noForecast(forecast.error);
    const day = new Date(`${next}T12:00:00+05:30`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', timeZone: IST });
    return (
      <PeakFailedView
        note={now}
        headline={none ? 'There is no forecast for today' : 'The forecast could not be loaded'}
        text={none ? 'The forecast is made by a job that runs at night. It has not finished yet.' : 'The numbers did not arrive. Try again in a moment.'}
        art={<Svg xml={scenes.art} />}
        run={none ? (role === 'admin' ? { label: run.isPending ? 'Starting…' : 'Run it again', disabled: run.isPending, onClick: () => run.mutate() } : undefined) : { label: 'Try again', onClick: () => void forecast.refetch() }}
        runNote={run.isError ? 'It could not be started. Try again.' : run.isSuccess ? 'It has started. Come back in a few minutes.' : none && role !== 'admin' ? 'Ask an admin to run it again.' : ''}
        today={{ title: 'Today', text: 'No forecast yet.' }}
        next={{ title: day, text: 'No forecast yet.', note: 'The next forecast that finishes fills this in' }}
      />
    );
  }

  const data = forecast.data;
  const h0 = parseInt(now, 10);
  const points: HourRange[] = (data?.series ?? []).map((p) => {
    const hour = istHour(p.ts);
    return { hour, low: p.lower, mid: p.predicted, high: p.upper, came: hour < h0 ? (p.actual ?? 0) : null };
  });
  const peak = points.reduce<HourRange | null>((best, p) => (!best || p.mid > best.mid ? p : best), null);
  const over = points.filter((p) => p.came != null);
  const left = points.filter((p) => p.came == null);
  const outside = over.filter((p) => p.came! < Math.floor(p.low) || p.came! > p.high);
  const sum = (xs: HourRange[], f: (p: HourRange) => number) => Math.round(xs.reduce((n, p) => n + f(p), 0));

  const raw = staffing.data?.blocks ?? [];
  const most = Math.max(0, ...raw.map((b) => b.forecast_orders));
  const blocks: Block[] = raw.map((b) => {
    const from = parseInt(b.from, 10);
    return { from, to: from + 4, drones: b.suggested_drones, operators: b.suggested_operators, peak: b.forecast_orders === most, past: from + 4 <= at };
  });
  const need = blocks.find((b) => b.peak);
  const m = data?.metrics;

  return (
    <PeakView
      tabs={[
        { label: 'City', on: !hub, onPick: () => setHub('') },
        { label: 'One hub', on: !!hub, onPick: () => setHub(hub || HUBS[0].value) },
        { label: 'Reasons', on: false, onPick: () => go('/reasons') },
      ]}
      pick={
        hub && (
          <select className="pick" aria-label="Hub" value={hub} onChange={(e) => setHub(e.target.value)}>
            {HUBS.map((h) => (
              <option key={h.value} value={h.value}>
                {h.label}
              </option>
            ))}
          </select>
        )
      }
      headline={peak ? `The busiest hour should be ${hh(peak.hour)}, with ${range(peak)} orders` : 'Loading the forecast…'}
      text={points.length ? `${sum(over, (p) => p.came!)} orders came in by ${hh(h0)}. The forecast adds about ${sum(left, (p) => p.mid)} more before midnight.` : ''}
      points={points}
      peak={peak?.hour ?? -1}
      now={{ at, label: now }}
      blocks={blocks}
      blocksNote={staffing.isPending ? 'Loading…' : 'No suggestion for today. It appears once the forecast has run.'}
      week={{
        title: 'How busy each hour is, where 100 is the busiest of the week',
        values: (data?.heatmap.values ?? []).map((r) => r.map((v) => Math.min(100, Math.round(v * 100)))),
        today: (new Date(`${today}T12:00:00+05:30`).getUTCDay() + 6) % 7,
        max: 100,
      }}
      trust={{
        big: over.length ? `${over.length - outside.length} of ${over.length}` : '0',
        text: over.length ? 'finished hours today landed inside the range. The range should hold about 8 times in 10.' : 'hours of today are over, so there is nothing to compare yet.',
        misses: outside.slice(-3).map((p) => ({ title: `${hh(p.hour)} had ${plural(p.came!, 'order')}`, text: `We said ${range(p)}.` })),
        errors: m?.mae != null && m.baseline_mae != null ? { ours: m.mae, simple: m.baseline_mae, note: m.eval_window ? `Measured over ${m.eval_window}.` : 'Average error, in orders an hour.' } : undefined,
      }}
      plan={
        need && {
          title: `From ${hh(need.from)} to ${hh(need.to)}`,
          text: `Have ${plural(need.drones, 'drone')} and ${plural(need.operators, 'operator')} ready. It is the busiest part of the day.`,
          actions: (
            <button className="ob" style={{ height: 44, fontSize: 14 }} onClick={() => go('/reasons')}>
              See why the forecast says this
            </button>
          ),
        }
      }
    />
  );
}
