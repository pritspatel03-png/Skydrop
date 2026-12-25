// S8x-02 hub planner. Sizes and colours are the design's.
import type { ReactNode } from 'react';

export const HEAT = ['#3A2A11', '#5F4214', '#996319', '#D4841E', '#FFAE3D'];
const X = (k: number) => 212 + (k - 1) * 108;
const Y = (pct: number) => 28.8 + (100 - Math.max(50, pct)) * 1.62;
const round = (n: number) => `${Math.round(n)}%`;

/** Coverage for each number of hubs that was worked out. Choosing a hollow step runs it. */
export function Steps({ done, today, chosen, busy, onChoose }: { done: Record<number, number>; today?: number; chosen: number; busy?: boolean; onChoose: (k: number) => void }) {
  const known = Object.keys(done).map(Number).sort((a, b) => a - b);
  const line = known.map((k, i) => (i ? `H${X(k)}V${Y(done[k])}` : `M${X(k)} ${Y(done[k])}`)).join('');
  return (
    <div className="relative">
      <svg viewBox="0 0 1016 196" aria-hidden="true" style={{ display: 'block', width: '100%', background: '#0A1320' }}>
        <path d="M0 .5H1016" stroke="#24344D" />
        {[50, 75, 100].map((p) => (
          <g key={p}>
            <path d={`M182 ${Y(p)}H992`} stroke="#18263B" />
            <text x="172" y={Y(p) + 4} fontSize="12" fill="#9FB0C7" textAnchor="end">{p}%</text>
          </g>
        ))}
        <path d={line} fill="none" stroke="#5B9BFF" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
          const pct = done[k];
          const on = k === chosen;
          return (
            <g key={k}>
              {pct === undefined ? (
                <circle cx={X(k)} cy="121.14" r="4.5" fill="none" stroke="#5C7294" strokeWidth="1.5" />
              ) : (
                <>
                  <circle cx={X(k)} cy={Y(pct)} r={on ? 9 : 6} fill={on ? '#E8EEF7' : '#5B9BFF'} stroke="#0A1320" strokeWidth="3" />
                  <text x={X(k)} y={Y(pct) - (on || k === today ? 16 : 14)} fontSize={on ? 20 : 13} fontWeight={on ? 700 : 600} fill={on || k === today ? '#E8EEF7' : '#9FB0C7'} textAnchor="middle">
                    {round(pct) + (k === today ? ' today' : '')}
                  </text>
                </>
              )}
              {on && <circle cx={X(k)} cy="150" r="17" fill="#E8EEF7" />}
              <text x={X(k)} y="155" fontSize="14" fontWeight={on ? 700 : pct === undefined ? 400 : 600} fill={on ? '#0E1B2C' : pct === undefined ? '#7E92AD' : '#E8EEF7'} textAnchor="middle">{k}</text>
            </g>
          );
        })}
        <text x="24" y="34" fontSize="13" fontWeight="600" fill="#E8EEF7">Orders covered</text>
        <text x="24" y="155" fontSize="13" fontWeight="600" fill="#E8EEF7">Hubs</text>
        <text x="992" y="182" fontSize="12" fill="#9FB0C7" textAnchor="end">Hollow steps are not worked out yet</text>
      </svg>
      <div role="group" aria-label="Number of hubs">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === chosen}
            aria-label={`${k} ${k === 1 ? 'hub' : 'hubs'}${done[k] === undefined ? ', not worked out yet' : `, ${round(done[k])} of orders`}`}
            disabled={busy}
            className="absolute"
            style={{ left: `${((X(k) - 40) / 1016) * 100}%`, width: `${(80 / 1016) * 100}%`, top: '55%', bottom: '10%', borderRadius: 12 }}
            onClick={() => onChoose(k)}
          />
        ))}
      </div>
    </div>
  );
}

export function PlannerView(p: {
  text: string;
  map: ReactNode;
  legend?: boolean;
  shows: 'today' | 'plan';
  onShows?: (v: 'today' | 'plan') => void;
  steps: ReactNode;
  lead: string;
  figure?: string;
  sentence: ReactNode;
  rows: [label: string, today: string, plan: ReactNode][];
  uncovered?: { id: string; name: string; colour: string; orders: string }[];
  keep: boolean;
  onKeep: () => void;
  yellow: boolean;
  onYellow: () => void;
  range: ReactNode;
  run: { label: string; busy?: boolean; onRun: () => void };
  note: ReactNode;
}) {
  return (
    <div className="op planner">
      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="relative min-h-0 flex-1 overflow-hidden" style={{ minHeight: 360 }}>
          {p.map}
          <header className="absolute flex items-start" style={{ left: 0, top: 0, height: 60, padding: '18px 20px 0 24px', background: '#0A1320' }}>
            <h1 className="j whitespace-nowrap" style={{ marginRight: 19, fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
              Hub planner
            </h1>
            <span className="sim" style={{ marginTop: 5 }}>Simulated data</span>
            <p className="dm" style={{ margin: '6px 0 0 16px', fontSize: 12 }}>
              {p.text}
            </p>
          </header>
          {p.onShows && (
            <div className="seg absolute" role="radiogroup" aria-label="Map shows" style={{ right: 24, top: 16, minWidth: 164, height: 40, borderRadius: 12 }}>
              {(['today', 'plan'] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={p.shows === v} style={{ borderRadius: 9, fontWeight: p.shows === v ? 700 : 600 }} onClick={() => p.onShows!(v)}>
                  {v === 'today' ? 'Today' : 'Plan'}
                </button>
              ))}
            </div>
          )}
          {p.legend && (
            <div className="dm absolute flex items-center" style={{ left: 24, bottom: 20, gap: 6, padding: '8px 12px', borderRadius: 8, background: '#0A1320', fontSize: 12 }}>
              <span style={{ marginRight: 4 }}>Not covered, few</span>
              {HEAT.map((c) => (
                <span key={c} style={{ width: 18, height: 12, background: c }} />
              ))}
              <span style={{ marginLeft: 4 }}>many orders</span>
            </div>
          )}
        </div>
        <div className="flex-none">{p.steps}</div>
      </div>
      <aside aria-label="Plan" className="planner-side" aria-live="polite">
        <h2 className="dm" style={{ fontSize: 14, lineHeight: '28px' }}>
          {p.lead}
        </h2>
        {p.figure && (
          <p className="j n" style={{ marginTop: -2, fontSize: 88, lineHeight: '92px', fontWeight: 600, letterSpacing: '-.045em' }}>
            {p.figure}
          </p>
        )}
        <div style={{ marginTop: 6, minHeight: 46, fontSize: 16, lineHeight: '23px' }}>{p.sentence}</div>
        {p.rows.length > 0 && (
          <div className="planner-table" style={{ marginTop: 24 }}>
            <div className="dm" aria-hidden="true" style={{ height: 26, border: 0, fontSize: 12, alignItems: 'start' }}>
              <span />
              <span>Today</span>
              <span>Plan</span>
            </div>
            {p.rows.map(([label, today, plan]) => (
              <div key={label} className="n">
                <span className="dm">{label}</span>
                <span className="dm">{today}</span>
                <b>{plan}</b>
              </div>
            ))}
          </div>
        )}
        {p.uncovered && (
          <>
            <h2 className="j" style={{ marginTop: 28, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
              Still uncovered
            </h2>
            <ul className="n" style={{ marginTop: 6, fontSize: 14 }}>
              {p.uncovered.map((u) => (
                <li key={u.id} className="flex items-center justify-between" style={{ height: 38, borderTop: '1px solid #24344D' }}>
                  <span className="flex items-center" style={{ gap: 10 }}>
                    <span style={{ width: 12, height: 12, background: u.colour }} />
                    {u.name}
                  </span>
                  <span className="dm">{u.orders}</span>
                </li>
              ))}
              {!p.uncovered.length && <li className="dm">Every order is within reach.</li>}
            </ul>
          </>
        )}
        <div className="planner-set">
          <label>
            Keep existing hubs
            <input type="checkbox" role="switch" className="switch small" checked={p.keep} onChange={p.onKeep} />
          </label>
          <label>
            No hubs in yellow zones
            <input type="checkbox" role="switch" className="switch small" checked={p.yellow} onChange={p.onYellow} />
          </label>
          <label style={{ borderBottom: '1px solid #24344D' }}>
            Drone range
            {p.range}
          </label>
        </div>
        <button type="button" className="mb w-full" style={{ marginTop: 40, height: 52, borderRadius: 12, fontSize: 16 }} disabled={p.run.busy} onClick={p.run.onRun}>
          {p.run.label}
        </button>
        <div className="dm" style={{ marginTop: 14, fontSize: 12 }}>
          {p.note}
        </div>
      </aside>
    </div>
  );
}
