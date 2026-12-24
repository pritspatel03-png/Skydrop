// RO-02 the live map and RO-03 turning drones off. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { scenes } from './scenes-ro02';
import { Icon, Svg } from './Svg';

export type Mark = 'flying' | 'home' | 'charging' | 'held' | 'ready' | 'bike' | 'walk';
const dots: Partial<Record<Mark, string>> = { bike: '#FFC53D', walk: '#FFFFFF' };

const Warn = () => <Icon d="M12 3l10 17.5H2zM12 9.5v5M12 17.5h.01" size={18} color="#FFC24D" />;

export interface MapFrame {
  drones: { on: boolean; disabled?: boolean; onToggle: () => void };
  map: ReactNode;
}

export function LiveMapView(
  p: MapFrame & {
    clock: string;
    headline: string;
    tools?: ReactNode;
    /** What the map's marks mean. */
    legend: [keyof typeof scenes, string][];
    board: { title: string; sub: string; key?: boolean; body: ReactNode };
    next?: { title: string; text: string; actions: ReactNode };
  },
) {
  return (
    <div className="op live">
      <div className="where">
        <header style={{ minHeight: 118, padding: '16px 24px 12px' }}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2" style={{ minHeight: 36 }}>
            <p className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
              Live map
            </p>
            <span className="sim">Simulated data</span>
            <span className="dm n">{p.clock}</span>
            <div className="ml-auto flex items-center gap-3.5 s" style={{ fontSize: 14, marginRight: -4 }}>
              {p.tools}
              <DroneSwitch {...p.drones} />
            </div>
          </div>
          <h1 className="j n" style={{ marginTop: 2, fontSize: 27, lineHeight: '36px', fontWeight: 600 }}>
            {p.headline}
          </h1>
        </header>
        <div className="ground">
          {p.map}
          <p className="s absolute flex items-center gap-2" style={{ left: 24, top: 16, color: '#FFE3A3', pointerEvents: 'none' }}>
            <Warn />
            Approximate – verify on Digital Sky
          </p>
        </div>
        <div className="legend">
          {p.legend.map(([mark, label]) => (
            <span key={label}>
              <Svg xml={scenes[mark]} />
              <span className="dm">{label}</span>
            </span>
          ))}
        </div>
      </div>
      <section aria-label="Open orders" className="orders">
        <div style={{ padding: '18px 24px 0' }}>
          <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
            {p.board.title}
          </h2>
          <p className="dm n" style={{ marginTop: 2, fontSize: 14, lineHeight: '20px' }}>
            {p.board.sub}
          </p>
          <p className="flex" style={{ marginTop: 24, height: 18 }}>
            {p.board.key && (
              <>
                <b className="s" style={{ width: 28 }}>
                  Bar
                </b>
                <span className="dm" style={{ width: 144 }}>
                  what we promised
                </span>
              </>
            )}
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style={{ marginTop: 2 }}>
              <circle cx="7" cy="7" r="5.5" fill="#E8EEF7" />
            </svg>
            <span className="dm" style={{ marginLeft: 8 }}>
              when it should arrive
            </span>
          </p>
        </div>
        {p.board.body}
        {p.next && (
          <div style={{ flex: 'none', minHeight: 210, borderTop: '1px solid #24344D', padding: '16px 24px 24px' }}>
            <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
              {p.next.title}
            </h2>
            <p className="dm n" style={{ marginTop: 4, fontSize: 14, lineHeight: '21px' }}>
              {p.next.text}
            </p>
            <div className="flex gap-3" style={{ marginTop: 18 }}>
              {p.next.actions}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function DroneSwitch({ on, disabled, onToggle }: MapFrame['drones']) {
  return (
    <>
      <span>Drones {on ? 'on' : 'off'}</span>
      <button type="button" role="switch" aria-checked={on} aria-label="Drones" className="toggle" disabled={disabled} onClick={onToggle} />
    </>
  );
}

export interface TimedOrder {
  id: string;
  to: string;
  detail: string;
  mark: Mark;
  held?: boolean;
  /** Minutes from now; missing when nothing is known. */
  arrives?: number;
  promised?: [number, number];
  late?: string;
}

// The design's scale: "now" at 265.9 px, 5.423 px a minute.
const NOW = 265.9;
const MIN = 5.423;
const clock = (t: number) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

/** Open orders on one time axis: when each was promised and when it should arrive. */
export function OrderTimes({ rows, now }: { rows: TimedOrder[]; now: number }) {
  const first = Math.ceil((now / 60000 - 14) / 10) * 10;
  const ticks = [0, 10, 20, 30, 40].map((m) => first + m).map((m) => ({ m, x: NOW + (m - now / 60000) * MIN })).filter((t) => t.x < 420);
  const h = Math.max(1, rows.length) * 37;
  const x = (m: number) => NOW + Math.max(-14, Math.min(34, m)) * MIN;
  return (
    <>
      <svg width="464" height="22" aria-hidden="true" style={{ display: 'block', flex: 'none', marginTop: 18 }}>
        {ticks.map((t) =>
          Math.abs(t.x - NOW) < 45 ? null : (
            <text key={t.m} x={t.x} y="14" fontSize="12" fill="#9FB0C7" textAnchor="middle">
              {clock(t.m * 60000)}
            </text>
          ),
        )}
        <rect x={NOW - 23} y="0" width="46" height="20" rx="5" fill="#fff" />
        <text x={NOW} y="14.5" fontSize="12" fontWeight="700" fill="#0E1B2C" textAnchor="middle">
          {clock(now)}
        </text>
      </svg>
      <div className="rows" style={{ marginTop: 8 }}>
        <ol>
          {rows.map((r) => (
            <li key={r.id}>
              <Link to={r.to} data-held={r.held}>
                <span className="absolute" style={{ left: 20, top: 6 }}>
                  <Svg xml={scenes[r.mark]} />
                </span>
                <b className="n s absolute" style={{ left: 56, top: 1, fontSize: 14, lineHeight: '19px' }}>
                  {r.id}
                </b>
                <span className="absolute truncate" style={{ left: 56, top: 18, width: 138, fontSize: 12, lineHeight: '16px', color: r.held ? '#C7D3E6' : '#9FB0C7' }}>
                  {r.detail}
                </span>
                {r.arrives !== undefined && <span className="sr-only">arrives {clock(now + r.arrives * 60000)}</span>}
              </Link>
            </li>
          ))}
        </ol>
        <svg className="times" width="464" height={h} style={{ overflow: 'visible' }} aria-hidden="true">
          {ticks.map((t) => t.x > 200 && <path key={t.m} d={`M${t.x} 0V${h}`} stroke="#24344D" />)}
          {rows.map((r, i) => {
            const y = i * 37 + 18.5;
            const color = dots[r.mark] ?? '#A99DFF';
            return (
              <g key={r.id}>
                {r.promised && (
                  <rect
                    x={x(r.promised[0])}
                    y={y - 5}
                    width={x(r.promised[1]) - x(r.promised[0])}
                    height="10"
                    rx="5"
                    {...(r.held ? { fill: 'none', stroke: '#FFC24D', strokeWidth: 1.8, strokeDasharray: '4 3' } : { fill: '#3A5072' })}
                  />
                )}
                {r.late && (
                  <text x={r.promised ? x(r.promised[1]) + 9.9 : NOW + 11} y={y + 4.5} fontSize="12" fontWeight="600" fill="#FFE3A3">
                    {r.late}
                  </text>
                )}
                {r.arrives !== undefined && <circle cx={x(r.arrives)} cy={y} r="6" fill={color} stroke="#111C2E" strokeWidth="2.5" />}
              </g>
            );
          })}
          <path d={`M${NOW} -6V${h}`} stroke="#fff" strokeWidth="2" />
        </svg>
      </div>
    </>
  );
}

/** One mark an order: drone diamonds, bike circles, walk bars. */
function Mix({ drone, bike, walk }: { drone: number; bike: number; walk: number }) {
  const all = [...Array(drone).fill('d'), ...Array(bike).fill('b'), ...Array(walk).fill('w')] as string[];
  // Filled in columns of three, as in the design; a long day shows shares, not every order.
  const shown = all.length > 99 ? all.filter((_, i) => Math.floor((i * 99) / all.length) !== Math.floor(((i - 1) * 99) / all.length)) : all;
  return (
    <svg width="620" height="56" viewBox="0 0 620 56" role="img" aria-label={`${drone} drone, ${bike} bike, ${walk} on foot`} style={{ maxWidth: '100%' }}>
      {shown.map((k, i) => {
        const x = 9 + 18.6 * Math.floor(i / 3);
        const y = 10 + 18 * (i % 3);
        if (k === 'd') return <rect key={i} x={x - 5} y={y - 5} width="10" height="10" rx="1.5" transform={`rotate(45 ${x} ${y})`} fill="#7C6CF2" />;
        if (k === 'b') return <circle key={i} cx={x} cy={y} r="6" fill="#FFC53D" />;
        return <rect key={i} x={x - 3.5} y={y - 7} width="7" height="14" rx="3.5" fill="#fff" />;
      })}
    </svg>
  );
}

export function DronesOffView(
  p: MapFrame & {
    note: string;
    today?: { title: string; modes?: { drone: number; bike: number; walk: number }; mix?: ReactNode; rows: [string, ReactNode, ReactNode][] };
    ask: { kicker: string; title: string; text: string; plan: ReactNode; facts: string[]; reason?: ReactNode; error?: string; cancel: () => void; confirm: { label: string; disabled?: boolean; onClick: () => void }; keep: string };
  },
) {
  return (
    <div className="op live asking">
      <div className="where">
        <header className="flex items-center gap-4" style={{ height: 64, padding: '0 20px 0 24px' }}>
          <p className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
            Live map
          </p>
          <span className="sim">Simulated data</span>
          <div className="s ml-auto flex items-center gap-3" style={{ fontSize: 14 }}>
            <DroneSwitch {...p.drones} />
          </div>
        </header>
        <div className="ground">
          {p.map}
          <p className="s absolute flex items-center gap-2" style={{ left: 24, top: 14, color: '#FFE3A3', pointerEvents: 'none' }}>
            <Warn />
            Approximate – verify on Digital Sky
          </p>
          <p className="dm absolute" style={{ left: 24, bottom: 16, padding: '7px 12px', borderRadius: 8, background: '#0A1320' }}>
            {p.note}
          </p>
        </div>
        {p.today && (
          <section aria-label="Dispatch today" style={{ flex: 'none', minHeight: 274, borderTop: '1px solid #24344D', padding: '13px 24px 12px' }}>
            <h2 className="j n" style={{ fontSize: 17, lineHeight: '24px', fontWeight: 600 }}>
              {p.today.title}
            </h2>
            <div style={{ marginTop: 10, height: 56 }}>{p.today.mix ?? (p.today.modes && <Mix {...p.today.modes} />)}</div>
            <div className="n" style={{ marginTop: 14, maxWidth: 616, fontSize: 14 }}>
              <div className="mix dm" style={{ height: 24, border: 0, fontSize: 13, alignItems: 'start' }}>
                <span />
                <span>SkyDrop</span>
                <span>Nearest free rider</span>
              </div>
              {p.today.rows.map(([label, ours, theirs]) => (
                <div key={label} className="mix">
                  <span className="dm">{label}</span>
                  <b className="s">{ours}</b>
                  <span className="dm">{theirs}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      <section role="dialog" aria-label={p.ask.kicker} className="ask overflow-auto" style={{ padding: '20px 32px 24px' }}>
        <p className="s dm" style={{ fontSize: 15, lineHeight: '22px' }}>
          {p.ask.kicker}
        </p>
        <h1 className="j n" style={{ marginTop: 4, fontSize: 30, lineHeight: '36px', fontWeight: 600 }}>
          {p.ask.title}
        </h1>
        <p className="dm n" style={{ marginTop: 4, fontSize: 15, lineHeight: '23px', maxWidth: 630 }}>
          {p.ask.text}
        </p>
        <div className="flex-1">{p.ask.plan}</div>
        <ul style={{ borderTop: '1px solid #24344D', paddingTop: 11, fontSize: 14, lineHeight: '23px' }}>
          {p.ask.facts.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        {p.ask.reason}
        {p.ask.error && (
          <p role="alert" className="bad s" style={{ marginTop: 12 }}>
            {p.ask.error}
          </p>
        )}
        <div className="flex gap-4" style={{ marginTop: 28 }}>
          <button type="button" className="ob" style={{ flex: '300 1 0', height: 48, borderRadius: 12, fontSize: 15 }} onClick={p.ask.cancel}>
            {p.ask.keep}
          </button>
          <button type="button" className="mb" style={{ flex: '324 1 0', height: 48, borderRadius: 12, fontSize: 15 }} disabled={p.ask.confirm.disabled} onClick={p.ask.confirm.onClick}>
            {p.ask.confirm.label}
          </button>
        </div>
      </section>
    </div>
  );
}

/** What happens to each flight and waiting order, as far as it is known. */
export function OffPlan({ flying, waiting }: { flying: { id: string; detail: string; time: string }[]; waiting: { id: string; detail: string; time: string }[] }) {
  return (
    <div style={{ padding: '20px 0' }}>
      {[
        { title: 'In the air now', rows: flying, none: 'Nothing is flying.' },
        { title: 'Waiting for a drone', rows: waiting, none: 'No order waits for a drone.' },
      ].map((g) => (
        <section key={g.title} style={{ marginBottom: 24 }}>
          <h2 className="s dm">{g.title}</h2>
          {!g.rows.length && <p style={{ marginTop: 8, fontSize: 15 }}>{g.none}</p>}
          {g.rows.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-4" style={{ height: 54, borderBottom: '1px solid #24344D' }}>
              <div className="min-w-0">
                <b className="s n" style={{ display: 'block', fontSize: 15, lineHeight: '20px' }}>
                  {r.id}
                </b>
                <span className="dm">{r.detail}</span>
              </div>
              <span className="s n">{r.time}</span>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
