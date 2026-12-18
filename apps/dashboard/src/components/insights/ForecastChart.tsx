// S3-UI-01 ForecastChart: SVG forecast with 80% band, actual dots and a "now" line.
export interface ForecastPoint {
  ts: string;
  predicted: number;
  lower: number;
  upper: number;
  actual: number | null;
}

export function ForecastChart({
  series,
  width = 760,
  height = 240,
}: {
  series: ForecastPoint[];
  width?: number;
  height?: number;
}) {
  if (!series.length) return <div className="text-d-muted">No forecast</div>;
  const pad = { l: 32, r: 12, t: 12, b: 24 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const maxY = Math.max(1, ...series.map((p) => Math.max(p.upper, p.actual ?? 0)));
  const x = (i: number) => pad.l + (i / Math.max(1, series.length - 1)) * w;
  const y = (v: number) => pad.t + h - (v / maxY) * h;

  const band = series
    .map((p, i) => `${x(i)},${y(p.upper)}`)
    .concat(
      series
        .slice()
        .reverse()
        .map((p, i) => `${x(series.length - 1 - i)},${y(p.lower)}`),
    )
    .join(' ');
  const line = series.map((p, i) => `${x(i)},${y(p.predicted)}`).join(' ');
  const nowIdx = series.findIndex((p) => p.actual === null);

  const peak = series.reduce((best, p, i) => (p.predicted > series[best].predicted ? i : best), 0);
  const hour = (ts: string) =>
    ts.includes('T') && Number.isFinite(Date.parse(ts))
      ? new Date(ts).toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Kolkata',
        })
      : ts.slice(0, 5);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      preserveAspectRatio="xMidYMid meet"
      className="block max-w-full"
      role="img"
      aria-label="demand forecast"
    >
      {[0, 0.25, 0.5, 0.75, 1].map((g) => (
        <line
          key={g}
          x1={pad.l}
          x2={width - pad.r}
          y1={pad.t + h * g}
          y2={pad.t + h * g}
          stroke="#24344D"
          strokeWidth={1}
        />
      ))}
      <g fontSize="12" fill="#9fb0c7">
        {[0, 0.5, 1].map((t) => (
          <text key={t} x={pad.l - 6} y={y(t * maxY) + 4} textAnchor="end">
            {Math.round(maxY * t)}
          </text>
        ))}
        {series.map(
          (p, i) =>
            i % Math.ceil(series.length / 5) === 0 && (
              <text
                key={i}
                x={x(i)}
                y={height - 4}
                textAnchor={i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle'}
              >
                {hour(p.ts)}
              </text>
            ),
        )}
        {series[peak].predicted > 0 && (
          <>
            <rect
              x={Math.max(pad.l, x(peak) - 30)}
              y={pad.t}
              width={Math.min(60, width - x(peak) + 16)}
              height={h}
              fill="#ff9f1c"
              opacity=".08"
            />
            <text
              x={Math.max(55, Math.min(width - 35, x(peak)))}
              y={pad.t + 14}
              fill="#ffbf40"
              textAnchor="middle"
            >
              Peak
            </text>
          </>
        )}
      </g>
      <g className="forecast-series">
        <polygon points={band} fill="#5B9BFF" fillOpacity={0.14} />
        <polyline
          points={line}
          fill="none"
          stroke="#9FB0C7"
          strokeWidth={2}
          strokeDasharray="5 4"
        />
        {series.map(
          (p, i) =>
            p.actual !== null && <circle key={i} cx={x(i)} cy={y(p.actual)} r={4} fill="#5B9BFF" />,
        )}
      </g>
      {nowIdx > 0 && (
        <line
          x1={x(nowIdx)}
          x2={x(nowIdx)}
          y1={pad.t}
          y2={pad.t + h}
          stroke="#9FB0C7"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
      )}
    </svg>
  );
}
