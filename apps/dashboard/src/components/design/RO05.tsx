// RO-05 where and when people order. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Icon } from './Svg';

export const CELL = ['#1B3355', '#24508A', '#2F72C9', '#6FA6F2', '#CFE2FF'];
/** Lower edge of each colour after the first: 1, 3, 5 and 8 orders, or wider steps for a busy map. */
export const cellSteps = (max: number) => (max <= 20 ? [1, 3, 5, 8] : [1, Math.ceil(max * 0.15), Math.ceil(max * 0.35), Math.ceil(max * 0.65)]);
export const cellColor = (orders: number, steps: number[]) => CELL[steps.filter((s) => orders >= s).length];
const stepLabel = (steps: number[], i: number) => (i === 0 ? '0' : i === 4 ? `${steps[3]}+` : steps[i] - 1 === steps[i - 1] ? `${steps[i - 1]}` : `${steps[i - 1]}–${steps[i] - 1}`);

export interface Hour {
  hour: number;
  orders: number | null;
  low?: number;
  high?: number;
}
export interface Area {
  name: string;
  share: string;
  orders: number;
  low?: number;
  mid?: number;
  high?: number;
}

function Hours({ hours, chosen }: { hours: Hour[]; chosen: number | null }) {
  const max = Math.max(15, Math.ceil(Math.max(0, ...hours.map((h) => Math.max(h.orders ?? 0, h.high ?? 0))) / 15) * 15);
  const unit = 93 / max;
  const step = 780 / Math.max(1, hours.length);
  const w = Math.min(22, step * 0.6);
  return (
    <svg viewBox="0 0 960 204" aria-hidden="true" style={{ display: 'block', width: '100%', maxWidth: 960, overflow: 'visible' }}>
      {hours.map((h, i) => h.hour === chosen && <rect key={i} x={151 + i * step - 1} y="16" width={Math.max(step - 2, 20)} height="160" rx="8" fill="#24344D" />)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M150 ${150 - 31 * i}H930`} stroke="#18263B" />
          <text x="140" y={154 - 31 * i} fontSize="12" fill="#9FB0C7" textAnchor="end">
            {(max / 3) * i}
          </text>
        </g>
      ))}
      {hours.map((h, i) => {
        const x = 150 + (i + 0.5) * step;
        const on = h.hour === chosen;
        return (
          <g key={h.hour}>
            {h.orders !== null && <rect x={x - w / 2} y={150 - h.orders * unit} width={w} height={h.orders * unit} rx="3" fill={on ? '#CFE2FF' : '#3F6CA8'} />}
            {h.low !== undefined && h.high !== undefined && <path d={`M${x} ${150 - h.high * unit}V${150 - h.low * unit}`} stroke="#FFC24D" strokeWidth="5" strokeLinecap="round" />}
            <text x={x} y="168" fontSize="12" fontWeight={on ? 700 : 400} fill={on ? '#E8EEF7' : '#9FB0C7'} textAnchor="middle">
              {String(h.hour).padStart(2, '0')}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** One row per area: the forecast range when known, and what was ordered. */
function Areas({ areas }: { areas: Area[] }) {
  // The design's scale: about 95 orders end at 370 px.
  const max = Math.max(1, ...areas.map((a) => a.high ?? a.orders));
  const x = (n: number) => 132.1 + (n * (areas.some((a) => a.high) ? 238.4 : 200)) / max;
  return (
    <ul className="relative" style={{ height: areas.length * 58 }}>
      {areas.map((a, i) => {
        const out = a.high !== undefined && (a.orders > a.high || a.orders < (a.low ?? 0));
        const y = i * 58;
        const right = a.high === undefined ? x(a.orders) : Math.max(x(a.high), x(a.orders));
        const left = out || right + 40 < 390;
        return (
          <li key={a.name} className="absolute" style={{ left: 0, top: y, width: 408, height: 58 }}>
            <svg width="408" height="58" aria-hidden="true" style={{ position: 'absolute' }}>
              <path d="M24 .5H384" stroke="#24344D" />
              {a.low !== undefined && a.high !== undefined && a.mid !== undefined ? (
                <>
                  <rect x={x(a.low)} y="18" width={x(a.high) - x(a.low)} height="16" rx="8" fill="#3A5072" />
                  <path d={`M${x(a.mid)} 18v16`} stroke="#111C2E" strokeWidth="2.5" />
                </>
              ) : (
                <rect x={x(0)} y="18" width={Math.max(4, x(a.orders) - x(0))} height="16" rx="8" fill="#3A5072" />
              )}
              <circle cx={x(a.orders)} cy="26" r="7.5" fill={out ? '#FFC24D' : '#CFE2FF'} stroke="#111C2E" strokeWidth="2.5" />
              <text x={left ? right + 14 : x(a.low ?? 0) - 12} y="31" fontSize="14" fontWeight="700" fill={out ? '#FFE3A3' : '#E8EEF7'} textAnchor={left ? 'start' : 'end'}>
                {a.orders}
              </text>
            </svg>
            <b className="s absolute truncate" style={{ left: 24, top: 8, width: 110, fontSize: 15, lineHeight: '20px' }}>
              {a.name}
            </b>
            <span className="n dm absolute" style={{ left: 24, top: 28 }}>
              {a.share}
            </span>
            <span className="sr-only">{a.orders} orders</span>
          </li>
        );
      })}
    </ul>
  );
}

export function DemandView(p: {
  headline: ReactNode;
  tools: ReactNode;
  map: ReactNode;
  legend: { title: string; steps: number[]; gap?: boolean };
  hours: Hour[];
  counted: string;
  chosen: number | null;
  playing: boolean;
  onPlay: () => void;
  onHour: (h: number | null) => void;
  side: { title: string; text?: string; key?: boolean; areas: Area[]; note?: ReactNode; more?: ReactNode };
}) {
  const [first, last] = [p.hours[0]?.hour ?? 0, p.hours[p.hours.length - 1]?.hour ?? 23];
  return (
    <div className="op demand">
      <div className="flex min-h-0 min-w-0 flex-col">
        <header className="flex-none" style={{ minHeight: 142, padding: '14px 24px 8px' }}>
          <div className="flex flex-wrap items-center gap-4" style={{ minHeight: 36, marginRight: -4 }}>
            <p className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
              Demand
            </p>
            <span className="sim">Simulated data</span>
            <span className="dm">Approximate map</span>
            <div className="s ml-auto flex items-center" style={{ gap: 18, fontSize: 14 }}>
              {p.tools}
            </div>
          </div>
          <h1 className="j n" style={{ marginTop: 2, maxWidth: 800, fontSize: 32, lineHeight: '40px', fontWeight: 600 }}>
            {p.headline}
          </h1>
        </header>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          {p.map}
          <div className="absolute flex items-center gap-3 n" style={{ left: 24, bottom: 16, height: 36, padding: '8px 14px', borderRadius: 8, background: '#0A1320' }}>
            <span className="dm">{p.legend.title}</span>
            {CELL.map((c, i) => (
              <span key={c} className="flex items-center gap-[5px]">
                <span style={{ width: 18, height: 12, background: c }} />
                {stepLabel(p.legend.steps, i)}
              </span>
            ))}
            {p.legend.gap && (
              <span className="flex items-center gap-[5px]">
                <svg width="18" height="12" aria-hidden="true">
                  <path d="M0 9L9 0M0 14L14 0M5 14L18 1M11 14l8-8" stroke="#3A4E6C" />
                  <rect x=".5" y=".5" width="17" height="11" fill="none" stroke="#5C7294" />
                </svg>
                not reached
              </span>
            )}
          </div>
        </div>
        <div className="hours relative flex-none" style={{ minHeight: 204, borderTop: '1px solid #24344D' }}>
          <Hours hours={p.hours} chosen={p.chosen} />
          <input
            type="range"
            aria-label="Hour of the day"
            aria-valuetext={p.chosen === null ? 'All day' : `${p.chosen}:00 to ${p.chosen + 1}:00`}
            min={first}
            max={last}
            value={p.chosen ?? first}
            onChange={(e) => p.onHour(Number(e.target.value))}
          />
          <b className="s absolute" style={{ left: 24, top: 20 }}>
            Orders an hour
          </b>
          <button type="button" aria-label={p.playing ? 'Pause' : 'Play the day'} className="absolute grid place-items-center" style={{ left: 24, top: 52, width: 52, height: 52, borderRadius: 26, background: '#E8EEF7', color: '#0E1B2C' }} onClick={p.onPlay}>
            <Icon size={24} d={p.playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'} />
          </button>
          <button type="button" className="lk absolute" aria-pressed={p.chosen === null} style={{ left: 24, top: 112, fontSize: 14, lineHeight: '36px' }} onClick={() => p.onHour(null)}>
            All day
          </button>
          <p className="dm absolute flex" style={{ left: 150, top: 178, gap: 22, fontSize: 12, lineHeight: '16px' }}>
            <span className="flex items-center gap-[7px]">
              <span style={{ width: 12, height: 12, borderRadius: 2, background: '#3F6CA8' }} />
              {p.counted}
            </span>
            <span className="flex items-center gap-[7px]">
              <span style={{ width: 5, height: 14, borderRadius: 3, background: '#FFC24D' }} />
              forecast, 8 in 10 range
            </span>
          </p>
        </div>
      </div>
      <section aria-label="Orders by area" className="flex flex-col overflow-auto" style={{ background: '#111C2E', padding: '20px 0 22px' }}>
        <h2 className="j n" style={{ padding: '0 20px 0 24px', fontSize: 24, lineHeight: '31px', fontWeight: 600 }}>
          {p.side.title}
        </h2>
        {p.side.text && (
          <p className="n dm" style={{ margin: '10px 24px 0', maxWidth: 350, fontSize: 14, lineHeight: '21px' }}>
            {p.side.text}
          </p>
        )}
        {p.side.key && (
          <p className="dm flex items-center" style={{ height: 22, margin: '16px 24px 0' }}>
            <span style={{ width: 34, height: 14, borderRadius: 7, background: '#3A5072', marginRight: 8 }} />
            forecast range
            <span style={{ width: 14, height: 14, borderRadius: 7, background: '#CFE2FF', margin: '0 6px 0 28px' }} />
            what was ordered
          </p>
        )}
        <div style={{ marginTop: 14 }}>
          <Areas areas={p.side.areas} />
        </div>
        {p.side.note && (
          <div className="dm" style={{ margin: '4px 24px 0', borderTop: '1px solid #24344D', paddingTop: 12, fontSize: 14, lineHeight: '21px' }}>
            {p.side.note}
          </div>
        )}
        {p.side.more && <div style={{ margin: 'auto 24px 0', borderTop: '1px solid #24344D', paddingTop: 16 }}>{p.side.more}</div>}
      </section>
    </div>
  );
}
