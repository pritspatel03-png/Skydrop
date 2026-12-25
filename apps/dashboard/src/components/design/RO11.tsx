// RO-11 why the forecast moved. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Top } from './RO10';

/** low, forecast, high, came in. */
export type Day = [number, number, number, number];
export interface Change {
  hub: string;
  day: string;
  orders: number;
  change: string;
  why: string;
}
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const Y = (n: number) => 239 - (n - 100) * 1.55;

export function ReasonsView(p: {
  tag?: string;
  tools?: ReactNode;
  headline: string;
  text: string;
  weeks: { title: string; days: Day[] }[];
  /** Week and day the signals explain. */
  chosen: [number, number];
  usual: { label: string; value: number };
  signals: { label: string; value: number }[];
  result: { label: string; value: number };
  signalsTitle: string;
  changesTitle: string;
  changes: Change[];
  errors: { label: string; pct: number; color: string }[];
}) {
  let at = p.usual.value;
  const X = (n: number) => 389 + (n - p.usual.value) * 5.9;
  const most = Math.max(...p.signals.map((s) => s.value));
  const max = Math.max(...p.errors.map((e) => e.pct));
  return (
    <div className="op flex h-full flex-col overflow-auto" style={{ background: '#0A1320' }}>
      <header className="flex-none" style={{ padding: '14px 24px 0' }}>
        <Top title="Forecast reasons" tag={p.tag}>
          {p.tools}
        </Top>
        <h1 className="j n" style={{ marginTop: 6, fontSize: 36, lineHeight: '44px', fontWeight: 600 }}>
          {p.headline}
        </h1>
        <div className="flex flex-wrap justify-between gap-4" style={{ marginTop: 4, minHeight: 22 }}>
          <p className="n dm" style={{ fontSize: 15, lineHeight: '22px' }}>
            {p.text}
          </p>
          <p className="dm flex" style={{ gap: 18, paddingTop: 8, height: 18 }}>
            <span className="flex items-center gap-[7px]">
              <svg width="12" height="18" aria-hidden="true">
                <rect x="1" y="1" width="10" height="16" rx="4" fill="#34496B" stroke="#7F9CC6" strokeWidth="1.5" />
              </svg>
              forecast, 8 in 10 range
            </span>
            <span className="flex items-center gap-[7px]">
              <svg width="14" height="14" aria-hidden="true">
                <circle cx="7" cy="7" r="6" fill="#5B9BFF" />
              </svg>
              came in
            </span>
          </p>
        </div>
      </header>
      <svg viewBox="0 0 1368 340" role="img" aria-label="Forecast range for each day of two weeks, with real orders" className="flex-none" style={{ display: 'block', width: '100%', maxWidth: 1368, marginTop: 6 }}>
        <g transform="translate(0 40)">
          {p.weeks.map((week, w) => (
            <g key={week.title} transform={`translate(${w * 640} 0)`}>
              <text x="70" y="-10.5" fontSize="15" fontWeight="600" fill="#E8EEF7">
                {week.title}
              </text>
              {[100, 150, 200].map((v) => (
                <g key={v}>
                  <path d={`M70 ${Y(v)}h588`} stroke="#18263B" />
                  {!w && (
                    <text x="58" y={Y(v) + 4} fontSize="12" fill="#9FB0C7" textAnchor="end">
                      {v}
                    </text>
                  )}
                </g>
              ))}
              {week.days.map(([low, mid, high, came], i) => {
                const x = 112 + i * 84;
                const on = w === p.chosen[0] && i === p.chosen[1];
                return (
                  <g key={i} textAnchor="middle" fontSize="13">
                    <title>{`${DAYS[i]}: forecast ${mid}, ${Math.round(low)} to ${Math.round(high)}. ${came} came in.`}</title>
                    {on && <rect x={x - 38} y="8" width="76" height="292" rx="10" fill="#18263B" />}
                    <rect x={x - 17} y={Y(high)} width="34" height={Y(low) - Y(high)} rx="9" fill={on ? '#5B4A1E' : '#34496B'} stroke={on ? '#FFC24D' : '#7F9CC6'} strokeWidth="1.6" />
                    <path d={`M${x - 12} ${Y(mid)}h24`} stroke={on ? '#FFE3A3' : '#9FB0C7'} strokeWidth="3" strokeLinecap="round" />
                    <circle cx={x} cy={Y(came)} r="7" fill="#5B9BFF" stroke="#0A1320" strokeWidth="2.5" />
                    <text x={x} y={Y(high) - 8} fontWeight="600" fill={on ? '#FFE3A3' : '#9FB0C7'}>
                      {mid}
                    </text>
                    <text x={x} y="290" fontWeight={on ? 700 : 400} fill={on ? '#E8EEF7' : '#9FB0C7'}>
                      {DAYS[i]}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      </svg>
      <div className="reasons-low flex-1" style={{ marginTop: 14, borderTop: '1px solid #24344D' }}>
        <section style={{ padding: '18px 0 16px' }}>
          <h2 className="j" style={{ padding: '0 24px', fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
            {p.signalsTitle}
          </h2>
          <svg viewBox="0 0 792 330" role="img" aria-label={`From ${p.usual.value} to ${p.result.value} orders`} style={{ display: 'block', width: '100%', maxWidth: 792, marginTop: 12, overflow: 'visible' }}>
            <path d={`M389 30V${86 + p.signals.length * 46}`} stroke="#5C7294" strokeDasharray="3 5" />
            <text x="24" y="28" fontSize="15" fill="#9FB0C7">
              {p.usual.label}
            </text>
            <circle cx="389" cy="23" r="8" fill="#9FB0C7" />
            <text x="405" y="28" fontSize="15" fontWeight="700" fill="#E8EEF7">
              {p.usual.value}
            </text>
            {p.signals.map((s, i) => {
              const from = at;
              at += s.value;
              const [a, b] = [Math.min(from, at), Math.max(from, at)];
              const y = 58 + i * 46;
              const big = s.value === most;
              return (
                <g key={s.label}>
                  <text x="24" y={y + 16} fontSize="15" fontWeight={big ? 600 : 400} fill="#E8EEF7">
                    {s.label}
                  </text>
                  <rect x={X(a)} y={y} width={X(b) - X(a)} height="22" rx="3" fill={s.value < 0 ? '#5D7FB5' : big ? '#FFC24D' : '#A88A4A'} />
                  <path d={`M${X(at)} ${y}v57`} stroke="#5C7294" strokeWidth="1.5" />
                  <text x={X(b) + 10} y={y + 16} fontSize="14" fontWeight={big ? 700 : 600} fill={big ? '#E8EEF7' : '#9FB0C7'}>
                    {s.value < 0 ? `−${-s.value}` : `+${s.value}`}
                  </text>
                </g>
              );
            })}
            <text x="24" y={74 + p.signals.length * 46} fontSize="15" fontWeight="700" fill="#E8EEF7">
              {p.result.label}
            </text>
            <circle cx={X(p.result.value)} cy={69 + p.signals.length * 46} r="9" fill="#FFE3A3" />
            <text x={X(p.result.value) + 18} y={77 + p.signals.length * 46} className="j" fontSize="24" fontWeight="600" fill="#E8EEF7">
              {p.result.value}
            </text>
          </svg>
          <p className="dm" style={{ padding: '0 24px', marginTop: -14, fontSize: 14, lineHeight: '21px' }}>
            These are signals the model used. They do not prove why people ordered.
          </p>
        </section>
        <section style={{ background: '#111C2E', padding: '18px 24px 24px 28px' }}>
          <h2 className="j" style={{ marginBottom: 10, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
            {p.changesTitle}
          </h2>
          <table className="reasons-table n">
            <thead className="sr-only">
              <tr>
                <th>Hub</th>
                <th>Day</th>
                <th>Orders</th>
                <th>Change</th>
                <th>Signals</th>
              </tr>
            </thead>
            <tbody>
              {p.changes.map((c) => (
                <tr key={c.hub + c.day}>
                  <th scope="row" className="s">
                    {c.hub}
                  </th>
                  <td className="dm">{c.day}</td>
                  <td className="s">{c.orders}</td>
                  <td style={{ color: '#FFE3A3' }}>{c.change}</td>
                  <td className="dm">{c.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 className="s" style={{ margin: '20px 0 8px', fontSize: 15, lineHeight: '22px' }}>
            Usual error on a day’s total
          </h3>
          {p.errors.map((e) => (
            <div key={e.label} className="flex items-center gap-3" style={{ height: 26, fontSize: 14 }}>
              <span className="dm" style={{ width: 216 }}>
                {e.label}
              </span>
              <span style={{ height: 8, width: (197 * e.pct) / max, borderRadius: '0 4px 4px 0', background: e.color }} />
              <b className="s n">{e.pct}%</b>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
