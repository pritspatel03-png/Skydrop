import { HubFilter } from '../components/Layout';
import { motion } from 'motion/react';
import { useReducedMotion } from '../motion';
import { CountUp } from '../motion/CountUp';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth, api } from '../lib/auth';
import { Empty } from '../components/Scene';

interface Accuracy {
  count: number;
  mae_min: number | null;
  within_promise_pct: number | null;
  eta_jumps_per_order: number | null;
  baseline: { mae_min: number | null; within_promise_pct: number | null; count: number };
  series: { date: string; mae_min: number; within_promise_pct: number }[];
  by_leg_mae: Record<string, number | null>;
}
const field =
  'rounded-full border border-d-line bg-d-panel px-3 h-9 text-[13px] [color-scheme:dark]';
const display = (value: number | null, unit = '') => (value == null ? 'Unavailable' : value + unit);
export function Eta() {
  const reduce = useReducedMotion();
  const hub = useAuth((s) => s.hubId);
  const [mode, setMode] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const params = new URLSearchParams({ mode, from, to, hub_id: hub ?? '' }).toString();
  const query = useQuery({
    placeholderData: (prev) => prev,
    queryKey: ['eta-accuracy', params],
    queryFn: () => api.get<Accuracy>('/api/v1/insights/eta-accuracy?' + params),
  });
  const data = query.data;
  const days = data?.series ?? [];
  const max = Math.max(1, data?.baseline.mae_min ?? 0, ...days.map((d) => d.mae_min));
  const x = (i: number) => 12 + (976 * i) / Math.max(1, days.length - 1);
  const y = (v: number) => 292 - (v / max) * 245;
  return (
    <main className="h-full space-y-3 overflow-auto px-5 py-[18px] text-d-text">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-head text-xl font-bold">
          Delivery time accuracy{' '}
          <span className="rounded-lg bg-d-raised px-2.5 py-1.5 text-xs text-d-muted">
            Simulated data
          </span>
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <HubFilter />
          <label>
            From{' '}
            <input
              className={field}
              type="date"
              max={to}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            To{' '}
            <input
              className={field}
              type="date"
              min={from}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <select
            aria-label="Delivery mode"
            className={field}
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="">All modes</option>
            {['bike', 'drone', 'walk'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
      {query.error && <p role="alert">{query.error.message}</p>}
      {query.isPlaceholderData && <p role="status">Updating filters…</p>}{' '}
      {query.isPending && <p>Loading estimates…</p>}
      {data && !data.count && <Empty scene="bike-rider" title="No delivered orders here" body="Nothing with a delivery promise matches this selection. Try other filters." />}
      {data && data.count > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              [
                'Average error',
                display(data.mae_min, ' min'),
                'Hub-hour baseline · ' + display(data.baseline.mae_min, ' min'),
              ],
              [
                'Arrived inside the range',
                display(data.within_promise_pct, '%'),
                'Hub-hour baseline · ' + display(data.baseline.within_promise_pct, '%'),
              ],
              ['Time jumps per order', display(data.eta_jumps_per_order), null],
              ['Orders measured', display(data.count), days.length + ' days with deliveries'],
            ].map(([title, value, base]) => (
              <section key={title} className="rounded-xl border border-d-line bg-d-panel p-[14px]">
                <h2 className="text-xs leading-[15px] text-d-muted">{title}</h2>
                <p className="my-1 text-[26px] leading-[31px] font-bold tabular-nums">
                  {value && Number.isFinite(parseFloat(value)) ? (
                    <CountUp
                      startAt={0}
                      duration={400}
                      to={parseFloat(value)}
                      format={(n) =>
                        n.toLocaleString('en-US', {
                          maximumFractionDigits:
                            value.split('.')[1]?.match(/^\d+/)?.[0].length ?? 0,
                        }) + value.replace(/^[0-9.]+/, '')
                      }
                    />
                  ) : (
                    value
                  )}
                </p>
                <p className="text-xs leading-[15px] text-d-muted">
                  {base ? base : 'Live trips only · changes over five minutes'}
                </p>
              </section>
            ))}
          </div>
          <div className="grid gap-[14px] xl:grid-cols-[minmax(0,1fr)_320px]">
            <section className="rounded-xl border border-d-line bg-d-panel p-[14px]">
              <h2 className="font-bold">
                Average error by day (min){' '}
                <span className="ml-4 text-xs text-d-link">— SkyDrop AI</span>{' '}
                <span className="ml-3 text-xs text-d-muted">- - Hub-hour baseline</span>
              </h2>
              <svg
                viewBox="0 0 1000 320"
                className="w-full text-d-link"
                role="img"
                aria-label="Daily mean absolute error"
              >
                <path d="M12 292H988" stroke="currentColor" opacity=".3" />
                {[0.25, 0.5, 0.75, 1].map((k) => (
                  <path
                    key={k}
                    d={'M12 ' + y(max * k) + 'H988'}
                    stroke="#9FB0C7"
                    opacity=".16"
                    strokeDasharray="4 5"
                  />
                ))}
                {data.baseline.mae_min != null && (
                  <path
                    d={'M12 ' + y(data.baseline.mae_min) + 'H988'}
                    stroke="#9FB0C7"
                    strokeWidth="2"
                    strokeDasharray="6 5"
                  >
                    <title>Hub-hour baseline</title>
                  </path>
                )}
                <motion.path
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{
                    pathLength: 1,
                    d: days.map((d, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(d.mae_min)).join(' '),
                  }}
                  transition={{
                    pathLength: { duration: reduce ? 0 : 0.8 },
                    d: { duration: reduce ? 0 : 0.3 },
                  }}
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                />
                {days.map((d, i) => (
                  <motion.circle
                    key={d.date}
                    initial={false}
                    animate={{ cx: x(i), cy: y(d.mae_min) }}
                    transition={{ duration: reduce ? 0 : 0.3 }}
                    r="5"
                    fill="currentColor"
                  >
                    <title>
                      {d.date} · {d.mae_min} min · {d.within_promise_pct}% within promise
                    </title>
                  </motion.circle>
                ))}
              </svg>
              <div className="flex justify-between text-xs text-d-muted">
                <span>{days[0]?.date}</span>
                <span>
                  Peak {days.length ? Math.max(...days.map((d) => d.mae_min)).toFixed(2) : '—'} min
                </span>
                <span>{days.at(-1)?.date}</span>
              </div>
            </section>
            <section className="space-y-5 rounded-xl border border-d-line bg-d-panel p-[14px]">
              <h2 className="font-bold">Error by step (min)</h2>
              {Object.entries(data.by_leg_mae).map(([leg, v], i) => (
                <div key={leg} className="flex items-center gap-2 text-sm">
                  <span className="w-16 capitalize">{leg}</span>
                  <div className="flex-1">
                    <motion.div
                      initial={reduce ? false : { width: 0 }}
                      transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : i * 0.04 }}
                      className="h-2 rounded bg-d-link"
                      animate={{
                        width:
                          ((v ?? 0) /
                            Math.max(1, ...Object.values(data.by_leg_mae).map((n) => n ?? 0))) *
                            100 +
                          '%',
                      }}
                    />
                  </div>
                  {display(v, ' min')}
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
