// S7x-06 kite season. Sizes and colours are the design's.
import { type PointerEvent, type ReactNode, useRef, useState } from 'react';
import { scenes } from './scenes-s7x06';
import { Svg } from './Svg';

export interface KiteHours {
  from: number;
  to: number;
}
export interface KiteDay {
  label: string;
  when: 'past' | 'today' | 'next';
  tag?: string;
}
const X = (h: number) => 88 + h * 34;
export const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

/** One row per day. The handles move the paused hours in half-hour steps; the typed fields do the same by keyboard. */
function Calendar({ days, hours, now, onDrag }: { days: KiteDay[]; hours: KiteHours[]; now?: { at: number; label: string }; onDrag?: (i: number, edge: 'from' | 'to', hour: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const [held, setHeld] = useState<[number, 'from' | 'to'] | null>(null);
  let y = 150;
  const rows = days.map((d) => {
    const h = d.when === 'today' ? 60 : 36;
    y += h + 8;
    return { ...d, y: y - h - 8, h };
  });
  const today = rows.find((r) => r.when === 'today');
  const grip = today ? today.y - 14 : 312;
  const open = [...hours.map((h) => h.from), 24].map((end, i) => [i ? hours[i - 1].to : 0, end]).filter(([a, b]) => b > a);
  const move = (e: PointerEvent) => {
    if (!held || !svg.current) return;
    const box = svg.current.getBoundingClientRect();
    onDrag?.(held[0], held[1], Math.round(((((e.clientX - box.left) / box.width) * 928 - 88) / 34) * 2) / 2);
  };
  return (
    <svg
      ref={svg}
      viewBox={`0 108 928 ${y - 100}`}
      role="img"
      aria-label={`${days.length} days by 24 hours. Drones are paused ${hours.map((h) => `from ${hhmm(h.from)} to ${hhmm(h.to)}`).join(' and ')} each day.`}
      style={{ display: 'block', width: '100%', touchAction: held ? 'none' : undefined }}
      onPointerMove={move}
      onPointerUp={() => setHeld(null)}
      onPointerCancel={() => setHeld(null)}
    >
      <defs>
        {[
          ['kz', '#241D12', '#B98A45', 2],
          ['kz2', '#33290F', '#FFC24D', 2.4],
        ].map(([id, back, line, w]) => (
          <pattern key={id} id={String(id)} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="9" height="9" fill={String(back)} />
            <path d="M0 0V9" stroke={String(line)} strokeWidth={w} />
          </pattern>
        ))}
      </defs>
      {rows.map((r) => (
        <g key={r.label}>
          <g opacity={r.when === 'past' ? 0.45 : 1}>
            {open.map(([a, b]) => (
              <rect key={a} x={X(a)} y={r.y} width={X(b) - X(a)} height={r.h} rx="3" fill="#2B2664" />
            ))}
            {hours.map((h, i) => (
              <rect key={i} x={X(h.from)} y={r.y} width={Math.max(0, X(h.to) - X(h.from))} height={r.h} fill={`url(#${r.when === 'today' ? 'kz2' : 'kz'})`} />
            ))}
            {r.when === 'today' && open.map(([a, b]) => b - a > 1 && <path key={a} d={`M${X(a) + 10} ${r.y + 30}H${X(b) - 10}`} stroke="#A99DFF" strokeWidth="4" strokeLinecap="round" />)}
          </g>
          <text x="24" y={r.y + (r.when === 'today' ? (r.tag ? 27 : 35) : r.tag ? 15 : 22)} fontSize={r.when === 'today' ? 14 : 13} fontWeight={r.when === 'today' ? 700 : 400} fill={{ past: '#9FB0C7', today: '#E8EEF7', next: '#C7D3E6' }[r.when]}>
            {r.label}
          </text>
          {r.tag && <text x="24" y={r.y + (r.when === 'today' ? 45 : 31)} fontSize="12" fontWeight="600" fill="#FFE3A3">{r.tag}</text>}
        </g>
      ))}
      {hours.flatMap((h, i) =>
        (['from', 'to'] as const).map((edge) => (
          <g key={`${i}${edge}`} style={{ cursor: onDrag ? 'ew-resize' : undefined }} onPointerDown={onDrag && (() => setHeld([i, edge]))}>
            <path d={`M${X(h[edge])} 136V${y - 2}`} stroke="#FFC24D" strokeWidth="2" />
            <rect x={X(h[edge]) - 5} y={grip} width="10" height="44" rx="5" fill="#FFC24D" stroke="#0A1320" strokeWidth="2" />
            {onDrag && <rect x={X(h[edge]) - 14} y="136" width="28" height={y - 138} fill="transparent" />}
            <text x={X(h[edge])} y="128" fontSize="12" fontWeight="600" fill="#FFE3A3" textAnchor="middle">{hhmm(h[edge])}</text>
          </g>
        )),
      )}
      {now && today && (
        <>
          <path d={`M${X(now.at)} ${today.y - 6}V${today.y + 66}`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <rect x={X(now.at) + (now.at > 4 ? -86 : 8)} y={today.y + 18} width="78" height="24" rx="6" fill="#0A1320" />
          <text x={X(now.at) + (now.at > 4 ? -47 : 47)} y={today.y + 34.5} fontSize="12" fontWeight="600" fill="#fff" textAnchor="middle">{now.label}</text>
        </>
      )}
      {[0, 12, 24].map(
        (h) =>
          !hours.some((r) => Math.abs(r.from - h) < 1.5 || Math.abs(r.to - h) < 1.5) && (
            <text key={h} x={X(h)} y="128" fontSize="12" fill="#9FB0C7" textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>{String(h).padStart(2, '0')}</text>
          ),
      )}
    </svg>
  );
}

const Reach = ({ km, on }: { km: number; on: boolean }) => {
  const end = 6 + Math.min(km, 3.3) * 130;
  return (
    <svg width="460" height="20" aria-hidden="true" style={{ overflow: 'visible' }}>
      <path d={`M6 10H${end}`} stroke={on ? '#A99DFF' : '#4A5F7F'} strokeWidth="4" strokeLinecap="round" strokeDasharray={on ? undefined : '0 9'} />
      <circle cx="6" cy="10" r="5" fill="#E8EEF7" />
      <rect x={end - 4} y="4" width="12" height="12" rx="3" fill={on ? '#3DD68C' : '#4A5F7F'} />
      <text x={end + 20} y="14.5" fontSize="13" fontWeight={on ? 600 : 400} fill={on ? '#E8EEF7' : '#9FB0C7'}>{km} km</text>
    </svg>
  );
};

export function KiteView(p: {
  back?: ReactNode;
  dates: string;
  on: boolean;
  locked?: boolean;
  onSwitch: () => void;
  /** Opens or closes the typed dates and hours. */
  onHours: () => void;
  typed?: ReactNode;
  days: KiteDay[];
  hours: KiteHours[];
  now?: { at: number; label: string };
  onDrag?: (i: number, edge: 'from' | 'to', hour: number) => void;
  pads: { title: string; text?: string; rows: { id: string; name: string; km?: number; on: boolean }[]; note?: ReactNode; onPick: (id: string, on: boolean) => void };
  saved: ReactNode;
  actions: ReactNode;
  status: { label: string; figure: string; text: string; rows: [string, string][] };
  message: string;
  onMessage?: (v: string) => void;
  phone: { title: string; bike?: string; drone?: [string, string] };
}) {
  return (
    <div className="op kite">
      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="relative flex-none" style={{ height: 108 }}>
          <div className="absolute flex items-center" style={{ left: 24, right: 24, top: 18, height: 28 }}>
            <h1 className="j" style={{ marginRight: 16, fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
              Kite season
            </h1>
            <p className="dm">{p.dates}</p>
            <span className="ml-auto">{p.back}</span>
            <span className="sim" style={{ marginLeft: 16 }}>Simulated data</span>
          </div>
          <label className="s absolute flex cursor-pointer items-center gap-3" style={{ left: 24, top: 62, fontSize: 15, height: 28 }}>
            <input type="checkbox" role="switch" className="switch" checked={p.on} disabled={p.locked} onChange={p.onSwitch} />
            {p.on ? 'On. Drones stay down in the hatched hours' : 'Off. Drones fly at all hours'}
          </label>
          <button type="button" className="ob absolute" style={{ right: 24, top: 58, width: 144 }} aria-expanded={!!p.typed} onClick={p.onHours}>
            {p.typed ? 'Close' : 'Type exact hours'}
          </button>
          {p.typed && <div className="kite-typed">{p.typed}</div>}
        </div>
        <div className="flex-none" style={{ opacity: p.on ? 1 : 0.5 }}>
          <Calendar days={p.days} hours={p.hours} now={p.now} onDrag={p.locked ? undefined : p.onDrag} />
        </div>
        <section className="flex-1" style={{ padding: '22px 24px 10px' }}>
          <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
            {p.pads.title}
          </h2>
          <p className="dm">{p.pads.text}</p>
          <ul style={{ marginTop: 14 }}>
            {p.pads.rows.map((r) => (
              <li key={r.id}>
                <label className="kite-pad">
                  <span>{r.name}</span>
                  <span>{r.km !== undefined && <Reach km={r.km} on={r.on} />}</span>
                  <span className={r.on ? '' : 'dm'}>{r.on ? 'Drones allowed' : 'Bike only'}</span>
                  <input type="checkbox" className="tick" checked={r.on} disabled={p.locked} onChange={(e) => p.pads.onPick(r.id, e.target.checked)} />
                </label>
              </li>
            ))}
          </ul>
          {p.pads.note}
        </section>
        <footer className="kite-foot">
          <p className="dm">
            Hours are team assumptions, to agree with the drone partner.
            <br />
            {p.saved}
          </p>
          <div className="flex flex-none gap-3">{p.actions}</div>
        </footer>
      </div>
      <aside aria-label="Right now" className="kite-side">
        <h2 className="dm" style={{ fontSize: 14, lineHeight: '28px' }}>
          {p.status.label}
        </h2>
        <p className="j n whitespace-nowrap" style={{ marginTop: 2, fontSize: 64, lineHeight: '68px', fontWeight: 600, letterSpacing: '-.035em', wordSpacing: '.12em' }}>
          {p.status.figure}
        </p>
        <p style={{ marginTop: 10, fontSize: 15, lineHeight: '22px' }}>{p.status.text}</p>
        <dl style={{ marginTop: 24, fontSize: 14 }}>
          {p.status.rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between" style={{ height: 44, borderTop: '1px solid #24344D' }}>
              <dt className="dm">{label}</dt>
              <dd className="n font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="j" style={{ marginTop: 32, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
          What customers see
        </h2>
        <textarea aria-label="Message customers see" className="kite-message" maxLength={200} rows={2} value={p.message} readOnly={!p.onMessage || p.locked} onChange={(e) => p.onMessage?.(e.target.value)} />
        <div className="kite-phone" role="img" aria-label={`Phone preview: ${p.phone.title}`}>
          <div>
            <p className="j" style={{ width: 270, textWrap: 'wrap', fontSize: 31, lineHeight: '35px', fontWeight: 700 }}>
              {p.phone.title}
            </p>
            <p style={{ marginTop: 10, minHeight: 60, fontSize: 14, lineHeight: '20px', color: '#4B5768' }}>{p.message}</p>
            <svg width="264" height="56" viewBox="0 0 264 56" style={{ display: 'block', marginTop: 14 }}>
              <defs>
                <pattern id="kp" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="8" height="8" fill="#F2E4CB" />
                  <path d="M0 0V8" stroke="#B98A45" strokeWidth="2" />
                </pattern>
              </defs>
              <rect y="8" width="264" height="40" rx="5" fill="#E4E0FC" />
              {p.hours.map((h, i) => (
                <rect key={i} x={h.from * 11} y="8" width={Math.max(0, h.to - h.from) * 11} height="40" fill="url(#kp)" />
              ))}
              {p.now && <path d={`M${p.now.at * 11} 0V56`} stroke="#0E1B2C" strokeWidth="2.5" strokeLinecap="round" />}
            </svg>
            <div className="way" style={{ margin: '16px -6px 0', height: 74, border: '2px solid #0E1B2C', background: '#fff' }}>
              <Svg xml={scenes.bike} />
              <b>Bike now</b>
              <b className="j n">{p.phone.bike}</b>
            </div>
            {p.phone.drone && (
              <div className="way" style={{ margin: '10px -4px 0', height: 70 }}>
                <Svg xml={scenes.drone} />
                <b>{p.phone.drone[0]}</b>
                <b className="j n">{p.phone.drone[1]}</b>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
