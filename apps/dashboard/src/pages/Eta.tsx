// RO-10: how often orders arrive inside the promised time.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HubFilter } from '../components/Layout';
import { AccuracyView, DayBars, shareBins, StepBars } from '../components/design/RO10';
import { api, useAuth } from '../lib/auth';

interface Accuracy {
  count: number;
  mae_min: number | null;
  within_promise_pct: number | null;
  eta_jumps_per_order: number | null;
  baseline: { mae_min: number | null; within_promise_pct: number | null; count: number };
  series: { date: string; mae_min: number; within_promise_pct: number }[];
  by_leg_mae: Record<string, number | null>;
}
const STEPS: Record<string, string> = { pack: 'Pack', wait: 'Wait for a drone or rider', travel: 'Travel', handover: 'Hand over' };
const day = (date: string, options: Intl.DateTimeFormatOptions) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
const one = (n: number) => Math.round(n * 10) / 10;

export function Eta() {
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
  const data = query.data?.count ? query.data : undefined;
  const pct = data?.within_promise_pct;
  const simple = data?.baseline.within_promise_pct;
  // 40 days fit side by side.
  const days = (data?.series ?? []).slice(-40);
  const out = days.map((d) => Math.round(100 - d.within_promise_pct));
  const worstDay = days[out.indexOf(Math.max(...out))];
  const steps = Object.entries(data?.by_leg_mae ?? {}).flatMap(([k, v]) => (v == null ? [] : [{ label: STEPS[k] ?? k, late: v }]));
  const worst = steps.reduce<(typeof steps)[number] | null>((a, b) => (!a || b.late > a.late ? b : a), null);

  return (
    <AccuracyView
      tools={
        <>
          <span className="flex items-center gap-1">
            <input className="pick" type="date" aria-label="From date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
            to
            <input className="pick" type="date" aria-label="To date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </span>
          <select className="pick" aria-label="Delivery mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="">Drone, bike and foot</option>
            <option value="drone">Drone</option>
            <option value="bike">Bike</option>
            <option value="walk">On foot</option>
          </select>
          <HubFilter />
        </>
      }
      headline={
        query.isPending
          ? 'Loading delivery times…'
          : query.isError
            ? 'The delivery times could not be loaded'
            : !data
              ? 'No delivered orders here'
              : pct == null
                ? 'No order here had a promised time'
                : `${Math.round(pct)} of 100 orders arrive inside the time we promised`
      }
      text={
        query.isPlaceholderData
          ? 'Updating…'
          : data
            ? `${data.count.toLocaleString('en-IN')} orders. One dot is 1 of 100 orders.` +
              (data.mae_min == null ? '' : ` We are ${one(data.mae_min)} min off on average` + (data.baseline.mae_min == null ? '.' : `, a simple average is ${one(data.baseline.mae_min)}.`))
            : ''
      }
      empty={
        query.isError ? (
          <button role="alert" className="lk" style={{ fontSize: 15 }} onClick={() => void query.refetch()}>
            Try again
          </button>
        ) : query.data && !data ? (
          <p className="dm" style={{ fontSize: 15 }}>
            Choose other dates, another hub or another way to deliver.
          </p>
        ) : undefined
      }
      field={
        pct == null
          ? undefined
          : {
              label: `${Math.round(pct)} of 100 orders inside the promised range` + (simple == null ? '' : `, a simple average ${Math.round(simple)}`),
              range: 'Inside the range we promised',
              ours: shareBins(pct),
              simple: simple == null ? undefined : shareBins(simple),
              simpleText: simple == null ? undefined : `${Math.round(simple)} inside`,
              late: `${100 - Math.round(pct)} in 100 outside`,
              lateText: 'Too early or too late',
            }
      }
      day={
        data && worstDay
          ? {
              title: `${day(worstDay.date, { weekday: 'long', day: 'numeric', month: 'short' })} had the most orders outside the range`,
              text: `Orders outside the range, of each 100, by day${days.length < data.series.length ? ', last 40 days' : ''}.`,
              chart: (
                <DayBars
                  labels={['outside']}
                  days={days.map((d, i) => ({
                    label: days.length > 16 && i % 3 ? '\u200b'.repeat(i) : day(d.date, { day: 'numeric' }),
                    up: out[i],
                    loud: out[i] === Math.max(...out),
                    now: i === days.length - 1,
                    title: `${d.date}: ${d.mae_min.toFixed(1)} min off on average`,
                  }))}
                />
              ),
              note: `From ${day(days[0].date, { day: 'numeric', month: 'short' })} to ${day(days[days.length - 1].date, { day: 'numeric', month: 'short' })}.`,
            }
          : undefined
      }
      step={
        data && worst
          ? {
              title: `${worst.label} is what we misjudge most`,
              text: 'How many minutes off each step is, on average.',
              chart: <StepBars rows={steps} />,
              note:
                'The simple average uses the usual time for that hub and hour.' +
                (data.eta_jumps_per_order == null ? '' : ` Changes of more than 5 min after the promise: ${data.eta_jumps_per_order} for each order.`),
            }
          : undefined
      }
    />
  );
}
