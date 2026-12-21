import { useQuery } from '@tanstack/react-query';
import { getKpis } from '../lib/ops';
import { useAuth } from '../lib/auth';
import { useWs } from '../lib/useWs';
import { CountUp } from '../motion/CountUp';

// M10: numeric KPIs count up to their value; non-numeric ('—') render as-is.
function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-d-line bg-d-panel px-[14px] h-14 flex justify-center flex-col">
      <span className="text-xs text-d-muted">{label}</span>
      <span className="text-xl font-bold leading-tight text-d-text">
        {typeof value === 'number' ? <CountUp to={value} /> : value}
      </span>
    </div>
  );
}

export function KpiBar({ riders }: { riders?: number }) {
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
      <h1 className="font-head text-xl font-bold mr-2">Live operations</h1>
      <details className="relative">
        <summary className="list-none cursor-pointer" title="View order totals">
          <Kpi label="Orders today" value={k.orders_total} />
        </summary>
        <div className="absolute z-20 top-full mt-2 min-w-44 rounded-xl bg-d-panel p-4 border border-d-line shadow-xl">
          <p>
            Delivered <b className="float-right text-d-delivered">{k.delivered}</b>
          </p>
          <p>
            On hold <b className="float-right text-d-packing">{k.orders_on_hold}</b>
          </p>
          <p>
            Cancelled <b className="float-right">{k.cancelled}</b>
          </p>
        </div>
      </details>
      <Kpi
        label="Avg delivery"
        value={k.avg_delivery_min == null ? '—' : k.avg_delivery_min + ' min'}
      />
      <Kpi label="On time" value={k.on_time_pct == null ? '—' : k.on_time_pct + '%'} />
      <Kpi
        label="Fleet"
        value={
          k.drones_in_flight +
          ' flying · ' +
          k.drones_available +
          ' ready' +
          (riders == null ? '' : ' · ' + riders + ' riders')
        }
      />
    </div>
  );
}
