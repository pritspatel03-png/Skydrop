// RO-08 how long each product lasts. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { scenes } from './scenes-ro08';
import { Svg } from './Svg';

export interface StockRow {
  id: string;
  name: string;
  /** Second line, such as the hub, when the list covers more than one. */
  sub?: string;
  here: number;
  week: number;
  days: number;
  /** First and last day it may run out, when the forecast gives a range. */
  range?: [number, number];
  risk: boolean;
  restock: number;
}

const DAY = 412 / 14;
const x = (day: number) => 430 + Math.min(14, day) * DAY;

/** The drawing that fits the product name; a blister strip when nothing does. */
export const productArt = (name: string) => {
  const n = name.toLowerCase();
  if (/syrup|gel|lotion|bottle/.test(n)) return scenes.bottle;
  if (/ors|sachet|bandage|powder/.test(n)) return scenes.sachet;
  if (/insulin|needle|pen/.test(n)) return scenes.pen;
  if (/vitamin|tube/.test(n)) return scenes.tube;
  return scenes.strip;
};
const Art = ({ name, size }: { name: string; size: number }) => {
  const xml = productArt(name);
  const tall = xml === scenes.tube;
  return <Svg xml={xml} className="grid place-items-center [&>svg]:h-full [&>svg]:w-full" style={{ width: tall ? size * 0.842 : size, height: tall ? size * 1.21 : size }} />;
};
const days = (n: number) => `${n.toFixed(1)} days`;

export function StockView(p: {
  note?: string;
  tools: ReactNode;
  headline: ReactNode;
  rows: StockRow[];
  chosen?: string;
  onPick: (id: string) => void;
  ticks: { day: number; label: string }[];
  delivery?: { day: number; label: string };
  foot: string;
  empty?: ReactNode;
  side?: ReactNode;
}) {
  const most = Math.max(1, ...p.rows.map((r) => r.week));
  const h = p.rows.length * 53;
  return (
    <div className="op stock">
      <div className="min-w-0 overflow-auto">
        <div style={{ minWidth: 1024 }}>
          <header style={{ height: 146, padding: '14px 24px 0' }}>
            <div className="flex items-center gap-4" style={{ height: 36 }}>
              <p className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
                Stock forecast
              </p>
              <span className="sim">Simulated data</span>
              <span className="dm n">{p.note}</span>
              <div className="s ml-auto flex items-center" style={{ gap: 18, fontSize: 14 }}>
                {p.tools}
              </div>
            </div>
            <h1 className="j n" style={{ marginTop: 6, maxWidth: 900, fontSize: 34, lineHeight: '42px', fontWeight: 600 }}>
              {p.headline}
            </h1>
          </header>
          {p.empty ?? (
            <div className="relative" style={{ paddingTop: 64 }}>
              <div className="dm" aria-hidden="true">
                {([['Product', 70], ['Here now', 206], ['Next 7 days', 290], ['Lasts', 858], ['Suggested', 934]] as const).map(([label, left]) => (
                  <span key={label} className="absolute whitespace-nowrap" style={{ left, top: 10, ...(label === 'Suggested' && { left: undefined, right: 24 }), ...(label === 'Here now' && { left: 190, width: 80, textAlign: 'right' }) }}>
                    {label}
                  </span>
                ))}
              </div>
              <ul>
                {p.rows.map((r) => (
                  <li key={r.id} className="relative">
                    <button
                      type="button"
                      aria-pressed={r.id === p.chosen}
                      aria-label={`${r.name}, ${r.here} here now, ${r.week} needed in 7 days, lasts ${days(r.days)}, suggested ${r.restock || 'none'}`}
                      className="stock-row n"
                      onClick={() => p.onPick(r.id)}
                    >
                      {r.id === p.chosen && <span className="absolute" style={{ left: 0, top: 0, width: 4, height: 53, background: r.risk ? '#FF6B6E' : '#E8EEF7' }} />}
                      <span className="absolute" style={{ left: 22, top: 8 }}>
                        <Art name={r.name} size={38} />
                      </span>
                      <span className="absolute truncate" style={{ left: 70, top: r.sub ? 8 : 16, width: 150 }}>
                        {r.name}
                      </span>
                      {r.sub && (
                        <span className="dm absolute" style={{ left: 70, top: 27, fontSize: 12, lineHeight: '18px', fontWeight: 400 }}>
                          {r.sub}
                        </span>
                      )}
                      <span className={'absolute text-right' + (r.risk ? ' bad' : '')} style={{ left: 216, top: 16, width: 44 }}>
                        {r.here}
                      </span>
                      <span className="absolute" style={{ left: 290, top: 8 }}>
                        {r.week}
                      </span>
                      <span className={'absolute' + (r.risk ? ' bad' : '')} style={{ left: 858, top: 16 }}>
                        {days(r.days)}
                      </span>
                      <span className={'absolute text-right' + (r.restock ? '' : ' dm')} style={{ right: 24, top: 16, fontWeight: r.restock ? 600 : 400 }}>
                        {r.restock || 'none'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <svg width="1024" height={h + 40} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 34, pointerEvents: 'none', overflow: 'visible' }}>
                {p.delivery && <rect x="430" y="26" width={x(p.delivery.day) - 430} height={h + 4} fill="#FF6B6E" opacity=".1" />}
                {p.ticks.map((t) => (
                  <g key={t.day}>
                    <path d={`M${x(t.day)} 26V${h + 30}`} stroke="#24344D" />
                    <text x={x(t.day)} y="14" fontSize="12" fill="#9FB0C7" textAnchor="middle">
                      {t.label}
                    </text>
                  </g>
                ))}
                {p.delivery && (
                  <>
                    <path d={`M${x(p.delivery.day)} 26V${h + 30}`} stroke="#E8EEF7" strokeWidth="2" />
                    <text x={x(p.delivery.day) + 2} y="14" fontSize="12" fontWeight="600" fill="#E8EEF7" textAnchor="middle">
                      {p.delivery.label}
                    </text>
                  </>
                )}
                {p.rows.map((r, i) => {
                  const y = 56.5 + i * 53;
                  const color = r.risk ? '#FF6B6E' : '#5B9BFF';
                  const safe = r.range?.[0] ?? r.days;
                  return (
                    <g key={r.id}>
                      <path d={`M432 ${y}H${Math.max(433, x(safe))}`} stroke={color} strokeWidth="5" strokeLinecap="round" />
                      {r.range && <rect x={x(r.range[0])} y={y - 7} width={x(r.range[1]) - x(r.range[0])} height="14" rx={r.range[1] > 14 ? 0 : 7} fill={color} opacity=".42" />}
                      {r.days <= 14 && <path d={`M${x(r.days)} ${y - 9}v18`} stroke="#E8EEF7" strokeWidth="2.5" />}
                      <rect x="290" y={y + 9} width={(100 * r.week) / most} height="4" rx="2" fill="#5C7294" />
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
          <p className="dm n" style={{ padding: '12px 20px 24px 24px', lineHeight: '19px' }}>
            {p.foot}
          </p>
        </div>
      </div>
      {p.side}
    </div>
  );
}

export const StockSide = (p: { name: string; here: string; label: string; big: string; text: string; chart?: ReactNode; todo: string[]; actions?: ReactNode; foot?: ReactNode }) => (
  <section aria-label={p.name} className="overflow-auto" style={{ background: '#111C2E', padding: '20px 24px 24px' }}>
    <div className="flex" style={{ gap: 14, height: 92, marginLeft: -2 }}>
      <Art name={p.name} size={92} />
      <div className="flex flex-col justify-between" style={{ paddingTop: 6 }}>
        <h2 className="j n" style={{ fontSize: 24, lineHeight: '30px', fontWeight: 600 }}>
          {p.name}
        </h2>
        <p className="n dm" style={{ fontSize: 14, lineHeight: '20px' }}>
          {p.here}
        </p>
      </div>
    </div>
    <p className="dm" style={{ marginTop: 22, fontSize: 14, lineHeight: '20px' }}>
      {p.label}
    </p>
    <p className="j n" style={{ fontSize: 40, lineHeight: '60px', fontWeight: 600, letterSpacing: '-.04em' }}>
      {p.big}
    </p>
    <p className="dm" style={{ fontSize: 15, lineHeight: '22px' }}>
      {p.text}
    </p>
    {p.chart && <div style={{ margin: '22px -24px 0' }}>{p.chart}</div>}
    <h2 className="j" style={{ marginTop: 28, borderTop: '1px solid #24344D', paddingTop: 9, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
      What to do
    </h2>
    <div className="n dm grid gap-3" style={{ marginTop: 6, fontSize: 15, lineHeight: '22px' }}>
      {p.todo.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </div>
    {p.actions && (
      <div className="grid gap-3" style={{ marginTop: 26 }}>
        {p.actions}
      </div>
    )}
    {p.foot && <div style={{ marginTop: 24, borderTop: '1px solid #24344D', paddingTop: 15 }}>{p.foot}</div>}
  </section>
);
