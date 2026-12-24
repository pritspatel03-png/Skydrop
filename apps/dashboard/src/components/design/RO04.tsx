// RO-04 one order and S7x-05 the order list with its risk check. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Mark } from './RO02';
import { scenes } from './scenes-ro02';
import { Icon, Svg } from './Svg';

const clock = (t: number) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

export interface Way {
  id: string;
  title: string;
  sub: string;
  mark: Mark;
  /** Times in ms; a way without them shows no bar. */
  leaves?: number;
  arrives?: [number, number];
  disabled?: boolean;
}

const NOW = 334.3;
const MIN = 21.087;

function WayTimes({ ways, chosen, now, promised, first }: { ways: Way[]; chosen: string | null; now: number; promised?: [number, number]; first?: [number, number] }) {
  const x = (t: number) => NOW + Math.max(-4, Math.min(47, (t - now) / 60000)) * MIN;
  const h = 60 + ways.length * 66;
  const start = Math.ceil((now / 60000 - 4) / 10) * 10;
  return (
    <svg width="1368" height={h + 8} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      {[0, 10, 20, 30, 40].map((m) => {
        const t = (start + m) * 60000;
        return (
          <g key={m}>
            <path d={`M${x(t)} 26V${h}`} stroke="#24344D" />
            {Math.abs(x(t) - NOW) > 45 && (
              <text x={x(t)} y="16" fontSize="12" fill="#9FB0C7" textAnchor="middle">
                {clock(t)}
              </text>
            )}
          </g>
        );
      })}
      {promised && (
        <>
          <rect x={x(promised[0])} y="30" width={x(promised[1]) - x(promised[0])} height={h - 30} fill="#fff" opacity=".07" />
          <path d={`M${x(promised[0])} 30V${h}M${x(promised[1])} 30V${h}`} stroke="#E8EEF7" strokeDasharray="3 5" />
          <text x={(x(promised[0]) + x(promised[1])) / 2 + (first ? 21.1 : 0)} y="47.5" fontSize="13" fontWeight="600" fill="#E8EEF7" textAnchor="middle">
            Promised now
          </text>
        </>
      )}
      {first && (
        <>
          <rect x={x(first[0])} y="32" width={x(first[1]) - x(first[0])} height="22" rx="11" fill="#0A1320" stroke="#9FB0C7" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={(x(first[0]) + x(first[1])) / 2 - 10.5} y="47.5" fontSize="12" fill="#9FB0C7" textAnchor="middle">
            First promise, {clock(first[0])} to {clock(first[1])}
          </text>
        </>
      )}
      <path d={`M${NOW} 26V${h}`} stroke="#fff" strokeWidth="2" />
      <rect x={NOW - 23} y="2" width="46" height="20" rx="5" fill="#fff" />
      <text x={NOW} y="16.5" fontSize="12" fontWeight="700" fill="#0E1B2C" textAnchor="middle">
        {clock(now)}
      </text>
      {ways.map((w, i) => {
        if (!w.arrives) return null;
        const y = 94 + i * 66;
        const on = w.id === chosen;
        const ground = w.mark === 'bike' || w.mark === 'walk';
        const color = w.mark === 'bike' ? '#FFC53D' : w.mark === 'walk' ? '#fff' : '#A99DFF';
        const from = w.leaves === undefined ? NOW + 4 : x(w.leaves);
        const [a, b] = [x(w.arrives[0]), x(w.arrives[1])];
        const words = `${clock(w.arrives[0])} to ${clock(w.arrives[1])}`;
        return (
          <g key={w.id}>
            {from > NOW + 8 &&
              (ground ? (
                <path d={`M${NOW + 4} ${y}H${from}`} stroke={color} strokeWidth="3" strokeDasharray="0 7" strokeLinecap="round" />
              ) : (
                <path d={`M${NOW + 4} ${y}Q${(NOW + from) / 2} ${y + 22} ${from} ${y}`} fill="none" stroke={color} strokeWidth="3" opacity={on ? 1 : 0.6} />
              ))}
            {ground && a - from > 420 ? (
              <path d={`M${from} ${y}h70v-9h110v9h120v9h90v-9H${a}`} fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="round" />
            ) : (
              <path d={`M${from} ${y}H${a}`} stroke={color} strokeWidth={on ? 5 : 3.5} opacity={on ? 1 : 0.75} />
            )}
            <rect x={a} y={y - 9} width={Math.max(18, b - a)} height="18" rx="9" fill={color} opacity={on ? 1 : 0.75} />
            {w.leaves !== undefined && (
              <>
                <circle cx={from} cy={y} r="5" fill="#0A1320" stroke={color} strokeWidth="3" />
                <text x={from} y={y - 14} fontSize="13" fontWeight={on ? 600 : 400} fill={on ? '#E8EEF7' : '#9FB0C7'} textAnchor="middle">
                  leaves {clock(w.leaves)}
                </text>
              </>
            )}
            <text x={(a + b) / 2} y={y - 16} fontSize={on ? 15 : 13} fontWeight={on ? 700 : 600} fill="#E8EEF7" textAnchor="middle">
              {words}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export interface Step {
  title: string;
  sub?: string;
  time: string;
  done?: boolean;
}

const STEP = 62;
function Steps({ steps }: { steps: Step[] }) {
  const last = steps.filter((s) => s.done).length - 1;
  const y = (i: number) => 10 + i * STEP;
  const done = Math.max(0, last);
  return (
    <div className="relative" style={{ height: y(steps.length) }}>
      <svg width="16" height={y(steps.length)} aria-hidden="true" style={{ position: 'absolute' }}>
        {last > 0 && <path d={`M8 10V${y(done)}`} stroke="#3DD68C" strokeWidth="3" />}
        {last < steps.length - 1 && <path d={`M8 ${y(done) + 10}V${y(steps.length - 1)}`} stroke="#A99DFF" strokeWidth="3" strokeDasharray="0 8" strokeLinecap="round" />}
        {steps.map((s, i) =>
          s.done ? (
            <circle key={i} cx="8" cy={y(i)} r="6" fill="#3DD68C" stroke="#111C2E" strokeWidth="3" />
          ) : (
            <circle key={i} cx="8" cy={y(i)} r="6" fill="#111C2E" stroke="#A99DFF" strokeWidth="2.5" />
          ),
        )}
      </svg>
      <ol>
        {steps.map((s, i) => (
          <li key={i} className="absolute" style={{ left: 34, right: 0, top: i * STEP }}>
            <div className="flex justify-between gap-3" style={{ lineHeight: '20px' }}>
              <span className={s.done ? 's' : 'dm'} style={{ fontSize: 15 }}>
                {s.title}
              </span>
              <span className="n dm">{s.time}</span>
            </div>
            {s.sub && <p className="n dm truncate">{s.sub}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** How full the drone is and at what charge it may leave. */
export function Battery({ pct, needed, reserve }: { pct: number; needed: number; reserve?: number }) {
  const w = (p: number) => 3.6 * p;
  const line = 8 + w(needed);
  return (
    <svg width="400" height="120" viewBox="0 0 400 120" role="img" aria-label={`${pct} percent now, leaves at ${needed} percent`}>
      <rect x="1.5" y="31.5" width="373" height="59" rx="14" fill="none" stroke="#E8EEF7" strokeWidth="3" />
      <rect x="378" y="48" width="9" height="26" rx="4" fill="#E8EEF7" />
      <rect x="8" y="38" width={w(pct)} height="46" rx="8" fill="#7C6CF2" />
      {reserve && <rect x="8" y="38" width={w(reserve)} height="46" rx="8" fill="#B8AFFA" />}
      {needed > pct && <rect x={8 + w(pct)} y="39" width={w(needed - pct)} height="44" rx="4" fill="none" stroke="#A99DFF" strokeWidth="2" strokeDasharray="4 4" />}
      <path d={`M${line} 22V98`} stroke="#FFC24D" strokeWidth="3" />
      <text x={line} y="14" fontSize="13" fontWeight="600" fill="#FFE3A3" textAnchor={needed > 85 ? 'end' : 'middle'}>
        leaves at {needed}%
      </text>
      {reserve && (
        <text x={8 + w(reserve) / 2} y="66" fontSize="14" fontWeight="700" fill="#0E1B2C" textAnchor="middle">
          {reserve}%
        </text>
      )}
      <text x={8 + w(((reserve ?? 0) + pct) / 2)} y="66" fontSize="14" fontWeight="700" fill="#fff" textAnchor="middle">
        {pct}% now
      </text>
      {reserve && (
        <>
          <text x="8" y="114" fontSize="13" fill="#9FB0C7">
            {reserve}% always kept
          </text>
          <text x="150" y="114" fontSize="13" fill="#9FB0C7">
            {needed - reserve}% for this trip and back
          </text>
        </>
      )}
    </svg>
  );
}

export function OrderView(p: {
  id: string;
  headline: string;
  text?: string;
  actions?: ReactNode;
  ways: { list: Way[]; chosen: string | null; onChoose: (id: string) => void; now: number; promised?: [number, number]; first?: [number, number]; none?: string };
  /** Buttons and messages for the chosen way. */
  act?: ReactNode;
  map: ReactNode;
  wait?: { title: string; body: ReactNode };
  inside?: { art?: ReactNode; items: [string, string][]; note: string; total: string; foot?: string };
  steps: Step[];
}) {
  return (
    <div className="op flex h-full flex-col overflow-auto" style={{ background: '#0A1320' }}>
      <header className="flex items-start justify-between gap-4" style={{ padding: '18px 24px 0' }}>
        <div className="min-w-0">
          <div className="flex items-center gap-4" style={{ height: 28 }}>
            <Link to="/orders" className="lk" style={{ fontSize: 14, marginRight: -2 }}>
              Orders
            </Link>
            <p className="j truncate" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
              {p.id}
            </p>
            <span className="sim whitespace-nowrap">Simulated data</span>
          </div>
          <h1 className="j n" style={{ marginTop: 6, fontSize: 34, lineHeight: '42px', fontWeight: 600 }}>
            {p.headline}
          </h1>
          <p className="n dm" style={{ marginTop: 4, minHeight: 22, fontSize: 15, lineHeight: '22px' }}>
            {p.text}
          </p>
        </div>
        <div className="flex flex-none gap-2.5">{p.actions}</div>
      </header>
      <div role="radiogroup" aria-label="Ways to deliver this order" className="relative flex-none overflow-hidden" style={{ marginTop: 16, height: Math.max(1, p.ways.list.length) * 66 + 68 }}>
        <p className="s dm absolute" style={{ left: 24, top: 30 }}>
          {p.ways.none ?? 'Choose how it goes'}
        </p>
        {p.ways.list.map((w, i) => {
          const on = w.id === p.ways.chosen;
          return (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={w.disabled}
              onClick={() => p.ways.onChoose(w.id)}
              className="absolute w-full text-left"
              style={{ left: 0, top: 62 + i * 66, height: 64, background: on ? '#18263B' : undefined, opacity: w.disabled ? 0.6 : 1 }}
            >
              <span className="absolute grid place-items-center" style={{ left: 24, top: 21, width: 22, height: 22, borderRadius: 11, border: `2px solid ${on ? '#E8EEF7' : '#5C7294'}` }}>
                {on && <span style={{ width: 10, height: 10, borderRadius: 5, background: '#E8EEF7' }} />}
              </span>
              <span className="absolute way-mark" style={{ left: 60, top: 17 }}>
                <Svg xml={scenes[w.mark]} />
              </span>
              <b className="s absolute truncate" style={{ left: 104, top: 12, width: 140, fontSize: 15, lineHeight: '20px' }}>
                {w.title}
              </b>
              <span className="n absolute" style={{ left: 104, top: 33, whiteSpace: 'nowrap', color: on ? '#C7D3E6' : '#9FB0C7' }}>
                {w.sub}
              </span>
            </button>
          );
        })}
        <WayTimes ways={p.ways.list} chosen={p.ways.chosen} now={p.ways.now} promised={p.ways.promised} first={p.ways.first} />
      </div>
      {p.act}
      <div className="order-parts" style={{ marginTop: 14 }}>
        <div className="relative overflow-hidden" style={{ minHeight: 320 }}>
          {p.map}
          <span className="dm absolute" style={{ left: 24, top: 18, pointerEvents: 'none' }}>
            Approximate map
          </span>
        </div>
        <section aria-label="What it carries" style={{ borderTop: '1px solid #24344D', padding: '24px 32px' }}>
          {p.wait && (
            <div style={{ height: p.inside ? 199 : undefined, marginBottom: 20, borderBottom: p.inside && '1px solid #24344D' }}>
              <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
                {p.wait.title}
              </h2>
              <div style={{ marginTop: 14 }}>{p.wait.body}</div>
            </div>
          )}
          {p.inside && (
            <>
              <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
                What is inside
              </h2>
              <div className="flex items-start" style={{ marginTop: 12, fontSize: 14, lineHeight: '21px' }}>
                {p.inside.art}
                <dl className="n grid min-w-0 flex-1" style={{ gridTemplateColumns: '1fr auto', rowGap: 2 }}>
                  {p.inside.items.map(([name, price]) => (
                    <div key={name} className="contents">
                      <dt className="s whitespace-nowrap">{name}</dt>
                      <dd className="text-right">{price}</dd>
                    </div>
                  ))}
                  <dt className="dm" style={{ marginTop: 3 }}>
                    {p.inside.note}
                  </dt>
                  <dd className="s text-right" style={{ marginTop: 3 }}>
                    {p.inside.total}
                  </dd>
                </dl>
              </div>
              {p.inside.foot && (
                <p className="dm" style={{ marginTop: 21, lineHeight: '19px' }}>
                  {p.inside.foot}
                </p>
              )}
            </>
          )}
        </section>
        <section aria-label="History" style={{ background: '#111C2E', padding: '24px 24px 24px 28px' }}>
          <h2 className="j" style={{ marginBottom: 12, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
            So far
          </h2>
          <Steps steps={p.steps} />
        </section>
      </div>
    </div>
  );
}

export type Mode = 'drone' | 'bike' | 'walk';
/** Drone diamond, bike circle, walk bar. */
export const ModeDot = ({ mode }: { mode: Mode }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ display: 'block', flex: 'none' }}>
    {mode === 'drone' ? (
      <rect x="3.5" y="3.5" width="11" height="11" rx="1.5" transform="rotate(45 9 9)" fill="#7C6CF2" />
    ) : mode === 'bike' ? (
      <circle cx="9" cy="9" r="6" fill="#FFC53D" />
    ) : (
      <rect x="6" y="2" width="6" height="14" rx="3" fill="#fff" />
    )}
  </svg>
);

export interface OrderRow {
  id: string;
  time: string;
  who: string;
  place: string;
  size: string;
  mode: Mode | null;
  note?: string;
}

const Row = ({ o, h, bad, on, onOpen }: { o: OrderRow; h: number; bad?: boolean; on?: boolean; onOpen: () => void }) => (
  <button type="button" className="order-row n" data-on={on} aria-current={on || undefined} onClick={onOpen} style={{ height: h }}>
    <span className="s truncate">{o.id}</span>
    <span className="dm">{o.time}</span>
    <span className="truncate">{o.who}</span>
    <span className="truncate">{o.place}</span>
    <span className="dm">{o.size}</span>
    <span className="flex items-center gap-2">
      {o.mode && <ModeDot mode={o.mode} />}
      {o.mode ? { drone: 'Drone', bike: 'Bike', walk: 'Walk' }[o.mode] : '—'}
    </span>
    <span className={bad ? 's bad' : 'dm'} style={{ textAlign: 'right', fontSize: 12, lineHeight: '16px', whiteSpace: 'nowrap' }}>
      {o.note}
    </span>
  </button>
);

export function OrdersView(p: {
  search: ReactNode;
  filters?: ReactNode;
  headline: string;
  check: OrderRow[];
  clear: { title: string; rows: OrderRow[] };
  chosen?: string | null;
  onOpen: (id: string) => void;
  /** Loading, error or empty message in place of the rows. */
  message?: ReactNode;
  side?: ReactNode;
}) {
  return (
    <div className="op orders-page" data-side={!!p.side}>
      <div className="min-w-0 overflow-auto" style={{ paddingBottom: 20 }}>
        <header className="flex items-center" style={{ height: 64, padding: '0 24px' }}>
          <h1 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
            Orders
          </h1>
          <span className="sim" style={{ marginLeft: 20 }}>
            Simulated data
          </span>
          <div className="ml-auto flex items-center gap-4">{p.search}</div>
        </header>
        {p.filters}
        <h2 className="j n" style={{ padding: '12px 24px 16px', fontSize: 26, lineHeight: '32px', fontWeight: 600 }}>
          {p.headline}
        </h2>
        {p.check.map((o) => (
          <Row key={o.id} o={o} h={56} bad on={o.id === p.chosen} onOpen={() => p.onOpen(o.id)} />
        ))}
        {p.message ?? (
          <>
            <h2 className="s n" style={{ padding: '26px 24px 10px', fontSize: 16, lineHeight: '24px' }}>
              {p.clear.title}
            </h2>
            {p.clear.rows.map((o) => (
              <Row key={o.id} o={o} h={44} onOpen={() => p.onOpen(o.id)} />
            ))}
          </>
        )}
      </div>
      {p.side}
    </div>
  );
}

export function RiskSide(p: {
  id: string;
  map?: ReactNode;
  title: string;
  text: ReactNode;
  reasons: { label: string; points: number; base?: boolean }[];
  score: string;
  ask?: string;
  actions: ReactNode;
  foot: string;
}) {
  return (
    <aside aria-label={`Order ${p.id}`} className="flex flex-col overflow-auto" style={{ background: '#111C2E' }}>
      {p.map && (
        <div className="relative flex-none overflow-hidden" style={{ height: 300 }}>
          {p.map}
          <p className="absolute" style={{ left: 24, top: 16, padding: '3px 8px', borderRadius: 6, background: '#0C1626', fontSize: 12, color: '#9FB0C7' }}>
            Approximate map
          </p>
        </div>
      )}
      <div style={{ padding: '28px 24px 20px' }}>
        <h2 className="j" style={{ fontSize: 40, lineHeight: '48px', fontWeight: 600 }}>
          {p.title}
        </h2>
        <p className="dm n" style={{ marginTop: 6, fontSize: 14, lineHeight: '22px' }}>
          {p.text}
        </p>
        <h3 className="s" style={{ marginTop: 26, fontSize: 14, lineHeight: '20px' }}>
          Why it was picked
        </h3>
        <ul style={{ marginTop: 8, fontSize: 14 }}>
          {p.reasons.map((r) => (
            <li key={r.label} className={`why ${r.base ? 'dm' : ''}`}>
              <span>{r.label}</span>
              <span style={{ height: 8, borderRadius: '0 4px 4px 0', background: r.base ? '#4A5F7F' : '#9FB0C7', width: `min(100%, ${Math.round(r.points * 760)}px)` }} />
              <span className={`n ${r.base ? '' : 's'}`} style={{ textAlign: 'right' }}>
                {r.points ? (r.base ? '' : '+') + r.points.toFixed(2) : ''}
              </span>
            </li>
          ))}
          <li className="n flex items-center justify-between" style={{ height: 44, borderTop: '1px solid #5C7294' }}>
            <span>Score</span>
            <b>{p.score}</b>
          </li>
        </ul>
        {p.ask && <p style={{ marginTop: 16, fontSize: 15, lineHeight: '22px' }}>{p.ask}</p>}
      </div>
      <div style={{ borderTop: '1px solid #24344D', padding: '21px 24px' }}>
        <div className="flex gap-3">{p.actions}</div>
        <p className="dm" style={{ marginTop: 18 }}>
          A check, not a block. Nothing is cancelled automatically.
        </p>
        <p className="dm" style={{ marginTop: 4, fontSize: 12 }}>
          {p.foot}
        </p>
      </div>
    </aside>
  );
}

export const PHONE = 'M6 3h4l2 5-2.5 2a12 12 0 0 0 5 5l2-2.5 5 2v4c0 1-1 2-2 2A17 17 0 0 1 4 5c0-1 1-2 2-2z';
export const Search = ({ value, onSearch }: { value?: string; onSearch: (v: string) => void }) => (
  <label className="flex items-center gap-2" style={{ width: 220, height: 36, borderBottom: '1px solid #4A5F7F' }}>
    <Icon size={16} color="#9FB0C7" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5" />
    <input
      type="search"
      aria-label="Order or last 4 digits"
      placeholder="Order or last 4 digits"
      defaultValue={value}
      onBlur={(e) => onSearch(e.target.value.trim())}
      onKeyDown={(e) => e.key === 'Enter' && onSearch(e.currentTarget.value.trim())}
      className="min-w-0 flex-1 bg-transparent placeholder:text-[#9FB0C7]"
    />
  </label>
);
