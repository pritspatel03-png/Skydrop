import { useQuery } from '@tanstack/react-query';
import { getKpis } from '../lib/ops';
import { useAuth } from '../lib/auth';
import { useWs } from '../lib/useWs';
import { CountUp } from '../motion/CountUp';

// M10: numeric KPIs count up to their value; non-numeric ('—') render as-is.
function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-d-line bg-d-panel px-3 py-1.5 flex flex-col">
      <span className="text-[11px] text-d-muted">{label}</span>
      <span className="text-xl font-bold leading-tight text-d-text">
        {typeof value === 'number' ? <CountUp to={value} /> : value}
      </span>
    </div>
  );
}

export function KpiBar() {
  const hubId = useAuth((s) => s.hubId);
  const q = useQuery({
    queryKey: ['kpis', hubId],
    queryFn: () => getKpis(null, hubId),
    refetchInterval: 10_000, // AC: update within 10s of a delivery
  });

  // Faster refresh: refetch when ops channel reports a status/kpi change.
  useWs(['ops'], () => q.refetch());

  if (!q.data)
    return (
      <h1 className="font-head text-xl font-bold">
        Live operations{' '}
        <small className="text-xs text-d-muted">
          {q.error ? 'KPIs unavailable' : 'Loading KPIs…'}
        </small>
      </h1>
    );
  const k = q.data;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="font-head text-lg font-bold">Live operations</span>
      <Kpi label="Orders today" value={k.orders_total} />
      <Kpi label="Delivered" value={k.delivered} />
      <Kpi label="In flight" value={k.drones_in_flight} />
      <Kpi label="Available" value={k.drones_available} />
      <Kpi label="Avg min" value={k.avg_delivery_min ?? '—'} />
      <Kpi label="On time %" value={k.on_time_pct ?? '—'} />
      <Kpi label="On hold" value={k.orders_on_hold} />
    </div>
  );
}
