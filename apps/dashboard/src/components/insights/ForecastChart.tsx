// S3-UI-01 ForecastChart: SVG forecast with 80% band, actual dots and a "now" line.
export interface ForecastPoint { ts: string; predicted: number; lower: number; upper: number; actual: number | null }

export function ForecastChart({ series, width = 760, height = 240 }: { series: ForecastPoint[]; width?: number; height?: number }) {
  if (!series.length) return <div className="text-d-muted">No forecast</div>;
  const pad = { l: 32, r: 12, t: 12, b: 24 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const maxY = Math.max(1, ...series.map((p) => Math.max(p.upper, p.actual ?? 0)));
  const x = (i: number) => pad.l + (i / Math.max(1, series.length - 1)) * w;
  const y = (v: number) => pad.t + h - (v / maxY) * h;

  const band = series.map((p, i) => `${x(i)},${y(p.upper)}`).concat(
    series.slice().reverse().map((p, i) => `${x(series.length - 1 - i)},${y(p.lower)}`)).join(' ');
  const line = series.map((p, i) => `${x(i)},${y(p.predicted)}`).join(' ');
  const nowIdx = series.findIndex((p) => p.actual === null);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" preserveAspectRatio="xMidYMid meet" className="block max-w-full" role="img" aria-label="demand forecast">
      {[0, 0.25, 0.5, 0.75, 1].map((g) => (
        <line key={g} x1={pad.l} x2={width - pad.r} y1={pad.t + h * g} y2={pad.t + h * g} stroke="#24344D" strokeWidth={1} />
      ))}
      <polygon points={band} fill="#5B9BFF" fillOpacity={0.14} />
      <polyline points={line} fill="none" stroke="#9FB0C7" strokeWidth={2} strokeDasharray="5 4" />
      {series.map((p, i) => p.actual !== null && (
        <circle key={i} cx={x(i)} cy={y(p.actual)} r={4} fill="#5B9BFF" />
      ))}
      {nowIdx > 0 && (
        <line x1={x(nowIdx)} x2={x(nowIdx)} y1={pad.t} y2={pad.t + h} stroke="#9FB0C7" strokeWidth={1} strokeDasharray="3 3" />
      )}
    </svg>
  );
}
