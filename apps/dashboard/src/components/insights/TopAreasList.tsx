// S3-UI-01 TopAreasList: ranked areas with a share bar in the heat scale colour.
import { heatColor } from '../../lib/heatScale';

export interface TopArea { rank: number; name: string; orders: number; share_pct: number }

export function TopAreasList({ areas }: { areas: TopArea[] }) {
  const max = Math.max(1, ...areas.map((a) => a.orders));
  return (
    <ol className="flex flex-col gap-2">
      {areas.map((a) => (
        <li key={a.rank}>
          <div className="flex items-baseline justify-between text-[14px]">
            <span className="text-d-text">
              <span className="mr-2 text-d-muted tabular-nums">{a.rank}</span>{a.name}
            </span>
            <span className="tabular-nums text-d-muted">{a.orders}/h · {a.share_pct}%</span>
          </div>
          <div className="mt-1 h-1 rounded-full bg-d-raised">
            <div className="h-1 rounded-full" style={{ width: `${(a.orders / max) * 100}%`, background: heatColor(a.orders / max) }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
