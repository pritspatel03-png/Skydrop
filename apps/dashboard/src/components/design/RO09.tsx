// RO-09 fleet and safety. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import type { Mark } from './RO02';
import { scenes } from './scenes-ro09';
import { Icon, Svg } from './Svg';

export interface DroneRow {
  id: string;
  name: string;
  sub: string;
  mark: Exclude<Mark, 'bike' | 'walk'>;
  battery: number | null;
  service: string;
  serviceSoon?: boolean;
  /** Start and end of each flight in hours, when the API gives them. */
  flights?: [number, number][];
  /** How many flights today, when only the count is known. */
  count?: number;
  flyingNow?: boolean;
  charging?: [number, number];
  servicedAt?: number;
  hold?: [number, number];
}
const X = (hour: number) => 250 + (hour - 6) * 38.571;

/** Flights of every drone. With times they sit on the clock, otherwise they are counted. */
function Flights({ rows, now }: { rows: DroneRow[]; now?: { at: number; label: string } }) {
  const h = rows.length * 58;
  return (
    <svg width="1008" height={h + 30} aria-hidden="true" style={{ position: 'absolute', left: 0, top: -26, pointerEvents: 'none', overflow: 'visible' }}>
      <defs>
        <pattern id="held-stripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#2A2413" />
          <path d="M0 0V8" stroke="#FFC24D" strokeWidth="2" />
        </pattern>
      </defs>
      {now &&
        [6, 8, 10, 12, 14, 16, 18, 20].map(
          (t) =>
            Math.abs(t - now.at) > 0.5 && (
              <g key={t}>
                <path d={`M${X(t)} 22V${h + 26}`} stroke="#24344D" />
                <text x={X(t)} y="12" fontSize="12" fill="#9FB0C7" textAnchor="middle">
                  {String(t).padStart(2, '0')}:00
                </text>
              </g>
            ),
        )}
      {rows.map((r, i) => {
        const y = 55 + i * 58;
        const many = r.count ?? 0;
        const gap = Math.min(24, 480 / Math.max(1, many));
        return (
          <g key={r.id}>
            {now && <path d={`M250 ${y}H${X(now.at)}`} stroke="#33466A" strokeWidth="2" />}
            {r.servicedAt && <path d={`M${X(r.servicedAt) - 2.5} ${y - 7.5}h5v5h5v5h-5v5h-5v-5h-5v-5h5z`} fill="#3DD68C" />}
            {r.hold && <rect x={X(r.hold[0])} y={y - 13} width={X(r.hold[1]) - X(r.hold[0])} height="26" rx="4" fill="url(#held-stripe)" stroke="#FFC24D" strokeWidth="1.5" />}
            {r.flights?.map(([a, b], n) => (
              <rect key={n} x={X(a)} y={y - 9} width={Math.max(5, X(b) - X(a))} height="18" rx="3" fill={r.flyingNow && n === r.flights!.length - 1 ? '#A99DFF' : '#7C6CF2'} />
            ))}
            {r.charging && <path d={`M${X(r.charging[0])} ${y}H${X(r.charging[1])}`} stroke="#3DD68C" strokeWidth="5" strokeDasharray="2 4" />}
            {!r.flights && (
              <>
                {Array.from({ length: many }, (_, n) => (
                  <rect key={n} x={250 + n * gap} y={y - 9} width={Math.min(10, gap * 0.6)} height="18" rx="3" fill={r.flyingNow && n === many - 1 ? '#A99DFF' : '#7C6CF2'} />
                ))}
                <text x={250 + many * gap + (many ? 6 : 0)} y={y + 5} fontSize="14" fontWeight="600" fill="#E8EEF7">
                  {many || 'none yet'}
                </text>
              </>
            )}
            {r.battery !== null && (
              <>
                <rect x="806" y={y - 7} width="76" height="14" rx="4" fill="#24344D" />
                <rect x="806" y={y - 7} width={0.76 * r.battery} height="14" rx="4" fill={r.battery >= 80 ? '#7C6CF2' : '#6E79A8'} />
                <path d={`M825 ${y - 10}v20`} stroke="#E8EEF7" strokeWidth="2" />
              </>
            )}
          </g>
        );
      })}
      {now && (
        <>
          <path d={`M${X(now.at)} 10V${h + 26}`} stroke="#fff" strokeWidth="2" />
          <rect x={X(now.at) - 23} y="0" width="46" height="20" rx="5" fill="#fff" />
          <text x={X(now.at)} y="14.5" fontSize="12" fontWeight="700" fill="#0E1B2C" textAnchor="middle">
            {now.label}
          </text>
        </>
      )}
    </svg>
  );
}

export function FleetView(p: {
  tools: ReactNode;
  headline: string;
  text: string;
  rows: DroneRow[];
  chosen?: string;
  onPick: (id: string) => void;
  now?: { at: number; label: string };
  rowsNote?: ReactNode;
  weather: { chart?: ReactNode; limits: { label: string; value: string; limit: string; over?: boolean }[]; note?: string };
  holds: { id: string; title: string; text: string; onLift?: () => void }[];
  side?: ReactNode;
}) {
  return (
    <div className="op fleet">
      <div className="min-w-0 overflow-auto">
        <div className="flex min-h-full flex-col" style={{ minWidth: 1008 }}>
          <header style={{ height: 144, padding: '16px 24px 0' }}>
            <div className="flex items-center gap-4" style={{ height: 36 }}>
              <p className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700, marginTop: -4 }}>
                Fleet and safety
              </p>
              <span className="sim" style={{ marginTop: -4 }}>Simulated data</span>
              <div className="ml-auto flex items-center gap-2.5">{p.tools}</div>
            </div>
            <h1 className="j n" style={{ marginTop: 4, fontSize: 32, lineHeight: '40px', fontWeight: 600 }}>
              {p.headline}
            </h1>
            <p className="n dm" style={{ marginTop: 6, fontSize: 15, lineHeight: '22px' }}>
              {p.text}
            </p>
          </header>
          <div className="dm relative" style={{ height: 58 }}>
            <span className="absolute" style={{ left: 24 }}>Every flight today</span>
            <span className="absolute" style={{ left: 806 }}>Battery</span>
            <span className="absolute" style={{ right: 22 }}>Service in</span>
          </div>
          {p.rowsNote && <div style={{ padding: '0 24px 24px' }}>{p.rowsNote}</div>}
          <div className="relative flex-1" style={{ paddingBottom: 6 }}>
            <ul>
              {p.rows.map((r) => (
                <li key={r.id}>
                  <button type="button" aria-pressed={r.id === p.chosen} className="fleet-row n" onClick={() => p.onPick(r.id)}>
                    <Svg xml={scenes[r.mark]} style={{ position: 'absolute', left: 22, top: 13 }} />
                    <b className="s absolute truncate" style={{ left: 66, top: 9, width: 170, fontSize: 15, lineHeight: '20px' }}>
                      {r.name}
                    </b>
                    <span className="absolute whitespace-nowrap" style={{ left: 66, top: 30, color: r.mark === 'held' ? '#FFE3A3' : '#9FB0C7' }}>
                      {r.sub}
                    </span>
                    {r.count !== undefined && <span className="sr-only">{r.count} flights today</span>}
                    <b className="s absolute" style={{ left: 889, top: 19, fontSize: 14, lineHeight: '20px' }}>
                      {r.battery === null ? '—' : `${r.battery}%`}
                    </b>
                    <span className="absolute whitespace-nowrap" style={{ right: 22, top: 19, lineHeight: '20px', color: r.serviceSoon ? '#FFE3A3' : '#9FB0C7', fontWeight: r.serviceSoon ? 600 : 400 }}>
                      {r.service}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Flights rows={p.rows} now={p.now} />
          </div>
          <section aria-label="Weather and holds" className="flex flex-none" style={{ minHeight: 228, borderTop: '1px solid #24344D' }}>
            {p.weather.chart}
            <div style={{ width: 228, paddingTop: 14, paddingLeft: p.weather.chart ? 0 : 24, boxSizing: 'content-box' }}>
              <h2 className="j" style={{ marginBottom: 8, fontSize: 17, lineHeight: '24px', fontWeight: 600 }}>
                {p.weather.chart ? 'Other limits' : 'Weather limits'}
              </h2>
              {p.weather.limits.map((l) => (
                <p key={l.label} className={'n grid items-center whitespace-nowrap' + (l.over ? ' bad' : '')} style={{ gridTemplateColumns: '56px 74px 1fr', height: 26, fontSize: 14 }}>
                  <span className="dm">{l.label}</span>
                  <b className="s">{l.value}</b>
                  <span className={l.over ? '' : 'dm'} style={{ fontSize: 13 }}>
                    {l.over ? 'over, ' : ''}
                    {l.limit}
                  </span>
                </p>
              ))}
              <p className="dm" style={{ marginTop: 10, fontSize: 12 }}>
                {p.weather.note}
              </p>
            </div>
            <div className="min-w-0 flex-1" style={{ padding: '14px 18px 14px 0' }}>
              <h2 className="j" style={{ marginBottom: 8, fontSize: 17, lineHeight: '24px', fontWeight: 600 }}>
                {['No holds', 'One hold'][p.holds.length] ?? `${p.holds.length} holds`}
              </h2>
              <ul className="flex flex-wrap" style={{ gap: '14px 32px', fontSize: 14, lineHeight: '21px' }}>
                {p.holds.map((h) => (
                  <li key={h.id} style={{ maxWidth: 260 }}>
                    <b className="s block">{h.title}</b>
                    <span className="dm n">{h.text}</span>
                    {h.onLift && (
                      <button type="button" className="ob" style={{ marginTop: 12 }} onClick={h.onLift}>
                        Lift the hold
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
      {p.side}
    </div>
  );
}

export type Command = 'pause' | 'resume' | 'return_to_hub' | 'emergency_land';
const COMMANDS: [Command, string, string][] = [
  ['pause', 'Pause', 'M9 6v12M15 6v12'],
  ['resume', 'Resume', 'M8 5l11 7-11 7z'],
  ['return_to_hub', 'Return', 'M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3'],
  ['emergency_land', 'Land', 'M12 4v11M7 10l5 5 5-5M4 20h16'],
];

export function DroneSide(p: {
  title: string;
  text: string;
  hints?: Partial<Record<Command, string>>;
  onCommand?: (c: Command) => void;
  confirm?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section aria-label={p.title} className="flex flex-col overflow-auto" style={{ background: '#111C2E' }}>
      <div style={{ padding: '14px 24px 18px' }}>
        <Svg xml={scenes.drone} style={{ marginLeft: 62, height: 136 }} />
        <h2 className="j" style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600 }}>
          {p.title}
        </h2>
        <p className="n dm" style={{ marginTop: 4, fontSize: 14, lineHeight: '21px' }}>
          {p.text}
        </p>
        {p.onCommand && (
          <>
            <h3 className="s" style={{ marginTop: 13, fontSize: 14, lineHeight: '20px' }}>
              Supervisor overrides
            </h3>
            <div className="grid" style={{ marginTop: 6, gap: 8 }}>
              {COMMANDS.filter(([c]) => p.hints?.[c]).map(([c, label, d]) => (
                <button key={c} type="button" className="override" data-land={c === 'emergency_land'} onClick={() => p.onCommand!(c)}>
                  <Icon d={d} size={22} />
                  <span>
                    <b className="s block" style={{ fontSize: 15, lineHeight: '20px' }}>
                      {label}
                    </b>
                    <span className="dm block">{p.hints![c]}</span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {p.children}
      </div>
      {p.confirm}
    </section>
  );
}

/** Landing needs a reason; the other commands only a yes. */
export function ConfirmPanel(p: { title: string; text: string; reason?: { value: string; onChange: (v: string) => void; note: string }; error?: string; no: string; yes: string; disabled: boolean; onNo: () => void; onYes: () => void }) {
  return (
    <form
      aria-label={p.title}
      className="flex-1"
      style={{ background: '#18263B', padding: '20px 24px 40px' }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!p.disabled) p.onYes();
      }}
    >
      <h3 className="j" style={{ fontSize: 22, lineHeight: '30px', fontWeight: 600 }}>
        {p.title}
      </h3>
      <p className="n" style={{ marginTop: 6, fontSize: 14, lineHeight: '21px', color: '#C7D3E6' }}>
        {p.text}
      </p>
      {p.reason && (
        <>
          <label className="s block" htmlFor="why" style={{ marginTop: 12, fontSize: 14, lineHeight: '18px' }}>
            Why? You must give a reason
          </label>
          <textarea id="why" required value={p.reason.value} onChange={(e) => p.reason!.onChange(e.target.value)} className="reason-box" />
          <p style={{ marginTop: 8, lineHeight: '19px', color: '#C7D3E6' }}>{p.reason.note}</p>
        </>
      )}
      {p.error && (
        <p role="alert" className="bad" style={{ marginTop: 10 }}>
          {p.error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3" style={{ marginTop: 29 }}>
        <button type="button" className="ob" style={{ height: 48, borderRadius: 12, fontSize: 14 }} onClick={p.onNo}>
          {p.no}
        </button>
        <button className="land-now" disabled={p.disabled}>
          {p.yes}
        </button>
      </div>
    </form>
  );
}
export { scenes as fleetScenes };
