// RO-10 how well the promised times hold. Sizes and colours are the design's.
import type { ReactNode } from 'react';

export const Top = (p: { title: string; tag?: string; note?: string; children?: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-4" style={{ minHeight: 36 }}>
    <p className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
      {p.title}
    </p>
    <span className="sim">{p.tag ?? 'Simulated data'}</span>
    <span className="dm n">{p.note}</span>
    <div className="s ml-auto flex flex-wrap items-center" style={{ gap: 20, fontSize: 14 }}>
      {p.children}
    </div>
  </div>
);

/** Dots in each 2-minute step. Steps 7 to 10 are inside the promised range. */
export type Bins = Record<number, number>;
const inside = (b: number) => b >= 7 && b <= 10;

/** 100 orders when only the inside share is known: the rest sit beside the range. */
export const shareBins = (pct: number): Bins => {
  const n = Math.round(pct);
  const part = (total: number, i: number) => Math.floor(total / 4) + (i < total % 4 ? 1 : 0);
  return Object.fromEntries([0, 1, 2, 3].flatMap((i) => [[7 + i, part(n, i)], [11 + i, part(100 - n, i)]]));
};

const Dots = ({ bins, up }: { bins: Bins; up?: boolean }) => (
  <>
    {Object.entries(bins).flatMap(([b, n]) =>
      Array.from({ length: n }, (_, i) => (
        <circle
          key={b + '-' + i}
          cx={82.6 + 68 * Number(b) + 11.7 * (i % 5)}
          cy={up ? 176 - 11.7 * Math.floor(i / 5) : 216 + 11.7 * Math.floor(i / 5)}
          r="4.8"
          fill={up ? (inside(Number(b)) ? '#5B9BFF' : '#FFC24D') : inside(Number(b)) ? '#5C7294' : '#8B7B55'}
        />
      )),
    )}
  </>
);

export function AccuracyView(p: {
  tools: ReactNode;
  headline: string;
  text: string;
  /** Left out while loading, on an error or when there are no orders. */
  field?: { label: string; range: string; ours: Bins; simple?: Bins; simpleText?: string; early?: string; late: string; lateText: string; ticks?: boolean };
  empty?: ReactNode;
  day?: { title: string; text: string; chart: ReactNode; note: string };
  step?: { title: string; text: string; chart: ReactNode; note: string };
}) {
  return (
    <div className="op flex h-full flex-col overflow-auto" style={{ background: '#0A1320' }}>
      <header className="flex-none" style={{ padding: '14px 24px 0' }}>
        <Top title="Delivery time accuracy">{p.tools}</Top>
        <h1 className="j n" style={{ marginTop: 6, fontSize: 40, lineHeight: '48px', fontWeight: 600 }}>
          {p.headline}
        </h1>
        <p className="n dm" style={{ marginTop: 4, minHeight: 22, fontSize: 15, lineHeight: '22px' }}>
          {p.text}
        </p>
      </header>
      {p.empty && <div style={{ padding: 24 }}>{p.empty}</div>}
      {p.field && (
        <svg viewBox="0 0 1368 326" role="img" aria-label={p.field.label} className="flex-none" style={{ display: 'block', width: '100%', maxWidth: 1368, margin: '26px 0 22px', overflow: 'visible' }}>
          <rect x="548" y="22" width="272" height="292" fill="#fff" opacity=".06" />
          <path d="M548 22V314M820 22V314" stroke="#E8EEF7" strokeDasharray="3 5" />
          <text x="684" y="14" fontSize="14" fontWeight="600" fill="#E8EEF7" textAnchor="middle">
            {p.field.range}
          </text>
          <Dots bins={p.field.ours} up />
          {p.field.simple && <Dots bins={p.field.simple} />}
          <path d="M106 196H1296" stroke="#5C7294" strokeWidth="1.5" />
          {p.field.ticks &&
            ([[208, '10 min early'], [378, '5 min early'], [990, '5 min late'], [1160, '10 min late']] as const).map(([x, label]) => (
              <g key={x}>
                <rect x={x - 40} y="186" width="80" height="20" fill="#0A1320" />
                <text x={x} y="200.5" fontSize="12" fill="#9FB0C7" textAnchor="middle">
                  {label}
                </text>
              </g>
            ))}
          {p.field.early && (
            <>
              <text x="24" y="62" className="j" fontSize="24" fontWeight="600" fill="#FFE3A3">
                {p.field.early}
              </text>
              <text x="24" y="86" fontSize="14" fill="#9FB0C7">
                Nobody may be there yet
              </text>
            </>
          )}
          <text x="1344" y="62" className="j" fontSize="24" fontWeight="600" fill="#FFE3A3" textAnchor="end">
            {p.field.late}
          </text>
          <text x="1344" y="86" fontSize="14" fill="#9FB0C7" textAnchor="end">
            {p.field.lateText}
          </text>
          <text x="24" y="182" fontSize="14" fontWeight="600" fill="#E8EEF7">
            SkyDrop
          </text>
          {p.field.simple && (
            <>
              <text x="24" y="222" fontSize="14" fontWeight="600" fill="#9FB0C7">
                Simple average
              </text>
              <text x="24" y="242" fontSize="13" fill="#9FB0C7">
                {p.field.simpleText}
              </text>
            </>
          )}
        </svg>
      )}
      {p.day && p.step && (
        <div className="accuracy-low flex-1" style={{ borderTop: '1px solid #24344D' }}>
          {[p.day, p.step].map((s, i) => (
            <section key={s.title} aria-label={i ? 'By step' : 'By day'} style={{ padding: '24px 0', background: i ? '#111C2E' : undefined }}>
              <h2 className="j" style={{ padding: '0 24px', fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
                {s.title}
              </h2>
              <p className="n dm" style={{ padding: '4px 24px 0', maxWidth: 688, minHeight: i ? 60 : 66, fontSize: 14, lineHeight: '21px' }}>
                {s.text}
              </p>
              {s.chart}
              <p className="n dm" style={{ padding: `${i ? 20 : 16}px 24px 0`, maxWidth: 668, fontSize: 14, lineHeight: '21px' }}>
                {s.note}
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/** Late above the line and early below, or a single share when that is all there is. */
export function DayBars({ days, labels }: { days: { label: string; up: number; down?: number; now?: boolean; loud?: boolean; title?: string }[]; labels: [string, string?] }) {
  const both = days.some((d) => d.down !== undefined);
  const base = both ? 88 : 150;
  const k = both ? 5.2 : Math.min(5.2, 110 / Math.max(1, ...days.map((d) => d.up)));
  const step = Math.min(42, 588 / Math.max(1, days.length));
  const w = Math.min(26, step * 0.62);
  return (
    <svg viewBox="0 0 700 204" role="img" aria-label={days.map((d) => `${d.label}: ${d.up} ${labels[0]}${d.down === undefined ? '' : `, ${d.down} ${labels[1]}`}`).join('. ')} style={{ display: 'block', width: '100%', maxWidth: 700, overflow: 'visible' }}>
      <path d={`M44 ${base}H650`} stroke="#5C7294" />
      <text x="24" y={base - 26} fontSize="13" fill="#9FB0C7">
        {labels[0]}
      </text>
      {both && (
        <text x="24" y="122" fontSize="13" fill="#9FB0C7">
          {labels[1]}
        </text>
      )}
      {days.map((d, i) => {
        const x = 89 + i * step;
        const top = base - d.up * k;
        return (
          <g key={d.label}>
            {d.title && <title>{d.title}</title>}
            <rect x={x - w / 2} y={top} width={w} height={Math.max(0, d.up * k - 1)} rx="4" fill={d.loud ? '#FFC24D' : '#A88A4A'} />
            <text x={x} y={top - 6} fontSize="12" fontWeight="600" fill="#E8EEF7" textAnchor="middle">
              {d.up}
            </text>
            {d.down !== undefined && (
              <>
                <rect x={x - w / 2} y={base + 1} width={w} height={d.down * k - 1} rx="4" fill="#5D7FB5" />
                <text x={x} y={base + d.down * k + 15} fontSize="12" fill="#9FB0C7" textAnchor="middle">
                  {d.down}
                </text>
              </>
            )}
            <text x={x} y={both ? 196 : 170} fontSize="12" fontWeight={d.now ? 700 : 400} fill={d.now ? '#E8EEF7' : '#9FB0C7'} textAnchor="middle">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Minutes each step is off: early to the left when known, late (or the average) to the right. */
export function StepBars({ rows }: { rows: { label: string; early?: number; late: number }[] }) {
  const most = Math.max(...rows.map((r) => r.late));
  const both = rows.some((r) => r.early !== undefined);
  const mid = both ? 430 : 230;
  const k = both ? 42 : 300 / Math.max(1, most);
  return (
    <svg viewBox="0 0 668 186" role="img" aria-label={rows.map((r) => `${r.label}: ${r.early === undefined ? '' : r.early + ' early, '}${r.late} minutes`).join('. ')} style={{ display: 'block', width: '100%', maxWidth: 668, overflow: 'visible' }}>
      <path d={`M${mid} 22V${26 + rows.length * 38}`} stroke="#E8EEF7" strokeWidth="2" />
      {both && (
        <>
          <text x="420" y="14" fontSize="13" fill="#9FB0C7" textAnchor="end">
            early
          </text>
          <text x="440" y="14" fontSize="13" fill="#9FB0C7">
            late
          </text>
        </>
      )}
      {rows.map((r, i) => {
        const y = 40 + i * 38;
        const worst = r.late === most;
        return (
          <g key={r.label} fontSize="13" fill="#9FB0C7">
            <text x="24" y={y + 5} fontSize="14" fontWeight={worst ? 600 : 400} fill="#E8EEF7">
              {r.label}
            </text>
            {r.early !== undefined && (
              <>
                <path d={`M${430 - r.early * k} ${y}H427`} stroke="#5D7FB5" strokeWidth="12" />
                <text x={422 - r.early * k} y={y + 5} textAnchor="end">
                  {r.early.toFixed(1)}
                </text>
              </>
            )}
            <path d={`M${mid + 3} ${y}H${mid + Math.max(4, r.late * k)}`} stroke={worst ? '#FFC24D' : '#A88A4A'} strokeWidth="12" />
            <text x={mid + 8 + r.late * k} y={y + 5} fontWeight={worst ? 600 : 400} fill={worst ? '#E8EEF7' : '#9FB0C7'}>
              {r.late.toFixed(1)} min
            </text>
          </g>
        );
      })}
    </svg>
  );
}
