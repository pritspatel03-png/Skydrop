// S7x-03 airspace. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Icon } from './Svg';

export type AirMode = 'look' | 'draw' | 'check';
const MODES: [AirMode, string][] = [
  ['look', 'Look'],
  ['draw', 'Draw zone'],
  ['check', 'Check route'],
];
const X = (hour: number) => 118 + hour * 37.4167;

export interface DayZone {
  name: string;
  /** Hours since midnight, cut to today. */
  from: number;
  to: number;
  chosen?: boolean;
}
/** Today's temporary zones on a 24-hour line. */
export const DayLine = ({ zones, now, date }: { zones: DayZone[]; now: { at: number; label: string }; date: string }) => (
  <svg viewBox="0 128 1040 84" role="img" aria-label={`Temporary zones on ${date}: ${zones.map((z) => z.name).join(', ') || 'none'}`} style={{ display: 'block', width: '100%', maxWidth: 1040, background: '#0A1320' }}>
    <defs>
      <pattern id="zone-stripe" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V9" stroke="#FF9F1C" strokeWidth="2.6" />
      </pattern>
    </defs>
    <path d="M24 128H1016" stroke="#18263B" />
    <text x="24" y="158" fontSize="13" fontWeight="600" fill="#E8EEF7">Time</text>
    <text x="24" y="176" fontSize="12" fill="#9FB0C7">{date}</text>
    <rect x="118" y="150" width="898" height="22" rx="4" fill="#18263B" />
    {zones.map((z, i) => {
      const width = X(z.to) - X(z.from);
      return (
        <g key={i}>
          <title>{z.name}</title>
          <rect x={X(z.from)} y="150" width={width} height="22" fill={z.chosen ? '#FF9F1C' : '#24344D'} fillOpacity={z.chosen ? 0.16 : 1} stroke={z.chosen ? '#FF9F1C' : '#5C7294'} strokeWidth={z.chosen ? 1.5 : 1} />
          {z.chosen && <rect x={X(z.from)} y="150" width={width} height="22" fill="url(#zone-stripe)" />}
          {!z.chosen && width > z.name.length * 7 + 12 && <text x={X(z.from) + 8} y="165" fontSize="12" fill="#E8EEF7">{z.name}</text>}
        </g>
      );
    })}
    <path d={`M${X(now.at)} 142V180`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    <circle cx={X(now.at)} cy="142" r="6" fill="#fff" />
    <text x={X(now.at) + (now.at > 21 ? -12 : 12)} y="145" fontSize="12" fontWeight="600" fill="#E8EEF7" textAnchor={now.at > 21 ? 'end' : 'start'}>{now.label}</text>
    {[0, 4, 8, 12, 16, 20, 24].map(
      (h) =>
        Math.abs(h - now.at) > 1 && (
          <text key={h} x={X(h)} y="194" fontSize="12" fill="#9FB0C7" textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>{String(h).padStart(2, '0')}</text>
        ),
    )}
  </svg>
);

export interface CompareRow {
  label: string;
  before?: string;
  now: ReactNode;
}
export const Compare = ({ rows, heads = ['Before', 'Now'] }: { rows: CompareRow[]; heads?: [string, string] }) => (
  <dl style={{ marginTop: 18, borderTop: '1px solid #24344D', paddingTop: 8 }}>
    {rows.some((r) => r.before) && (
      <div className="air-row dm" style={{ height: 24, border: 0, fontSize: 12 }} aria-hidden="true">
        <span />
        <span>{heads[0]}</span>
        <span>{heads[1]}</span>
      </div>
    )}
    {rows.map((r) => (
      <div key={r.label} className="air-row n">
        <dt className="dm">{r.label}</dt>
        <dd className="dm">{r.before}</dd>
        <dd className="s">{r.now}</dd>
      </div>
    ))}
  </dl>
);

export const AirList = ({ title, top = 30, children }: { title: string; top?: number; children: ReactNode }) => (
  <section>
    <h3 style={{ marginTop: top, fontSize: 14, fontWeight: 600 }}>{title}</h3>
    <ul className="air-list">{children}</ul>
  </section>
);
export const LOCK = 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3';

export function AirspaceView(p: {
  mode: AirMode;
  onMode: (m: AirMode) => void;
  ready?: boolean;
  map: ReactNode;
  legend: boolean;
  onLegend: () => void;
  yellow: boolean;
  onYellow: () => void;
  strip: ReactNode;
  side: ReactNode;
}) {
  return (
    <div className="op air">
      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="relative min-h-0 flex-1 overflow-hidden" style={{ minHeight: 320 }}>
          {p.map}
          <div className="absolute flex items-center" style={{ left: 24, top: 16, height: 36 }}>
            <h1 className="j" style={{ width: 108, fontSize: 20, lineHeight: '36px', fontWeight: 700 }}>
              Airspace
            </h1>
            <div className="air-modes" role="group" aria-label="What to do on the map">
              {MODES.map(([mode, label]) => (
                <button key={mode} type="button" aria-pressed={p.mode === mode} disabled={p.ready === false} onClick={() => p.onMode(mode)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className="s pointer-events-none absolute flex items-center gap-2" style={{ left: 24, top: 62, color: '#FFE3A3' }}>
            <Icon d="M12 4l9 16H3zM12 10v4.500M12 17.500v.01" size={18} color="#FFC24D" />
            Approximate – verify on Digital Sky
          </p>
          <button type="button" aria-label="What the colours mean" aria-expanded={p.legend} className="absolute grid place-items-center" style={{ left: 432, top: 16, width: 36, height: 36, borderRadius: 10, background: '#111C2E' }} onClick={p.onLegend}>
            <Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.400-1 .9-1 1.700M12 17v.01" color="#9FB0C7" />
          </button>
          {p.legend && (
            <ul className="air-legend">
              <li>
                <i style={{ background: '#FF6B6E55', borderColor: '#FF6B6E' }} />
                Red, no flying
              </li>
              <li>
                <i style={{ background: '#FFC24D22', borderColor: '#FFC24D' }} />
                Yellow, permission needed
              </li>
              <li>
                <i style={{ background: 'repeating-linear-gradient(135deg, #FF9F1C 0 2px, transparent 2px 6px)', borderColor: '#FF9F1C' }} />
                Temporary, no flying
              </li>
              <li>
                <label className="flex cursor-pointer items-center" style={{ gap: 10, minHeight: 36 }}>
                  <input type="checkbox" checked={p.yellow} onChange={p.onYellow} style={{ width: 18, height: 18, accentColor: '#8FBAFF' }} />
                  Show yellow zones
                </label>
              </li>
            </ul>
          )}
        </div>
        <div className="flex-none" style={{ borderTop: '1px solid #24344D' }}>{p.strip}</div>
      </div>
      <aside className="air-side" aria-label="Zone details">
        {p.side}
        <p className="dm mt-auto" style={{ paddingTop: 24, width: 280, fontSize: 12 }}>
          You draw zones. Drones plan their own routes.
          <br />
          <span className="sim">Simulated data</span>
        </p>
      </aside>
    </div>
  );
}

export const AirTitle = ({ title, children }: { title: string; children?: ReactNode }) => (
  <>
    <h2 className="j" style={{ fontSize: 20, lineHeight: '26px', fontWeight: 700 }}>
      {title}
    </h2>
    {children && (
      <div className="dm" style={{ marginTop: 6 }}>
        {children}
      </div>
    )}
  </>
);
export const AirField = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="air-field block">
    <span className="dm" style={{ fontSize: 12 }}>
      {label}
    </span>
    {children}
  </label>
);
