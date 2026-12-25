// S7x-04 today and "Ask your data". Sizes and colours are the design's.
import type { FormEvent, ReactNode, RefObject } from 'react';
import { Link } from 'react-router-dom';
import { scenes } from './scenes-s7x04';
import { LOCK } from './S7x03';
import { Icon, Svg } from './Svg';

const SEND = 'M12 19V5M6 11l6-6 6 6';

export interface TodayDrone {
  id: string;
  name: string;
  mark: 'flying' | 'charging' | 'ready';
  sub: string;
  battery?: number | null;
}

export function TodayView(p: {
  when: string;
  figure?: string;
  sentence: ReactNode;
  /** Yesterday's line, or what the summary says. */
  middle?: ReactNode;
  rows: { label: string; text: string; link?: [string, string] }[];
  note?: string;
  now: string;
  drones: TodayDrone[];
  orders: ReactNode;
  ask: ReactNode;
}) {
  return (
    <div className="op today">
      <div className="flex min-w-0 flex-col">
        <section style={{ minHeight: 530, padding: '18px 24px 26px' }}>
          <header className="flex items-start" style={{ height: 28 }}>
            <h1 className="j" style={{ marginRight: 15, fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
              Today
            </h1>
            <p className="dm" style={{ marginTop: 5 }}>
              {p.when}
            </p>
            <span className="sim ml-auto" style={{ marginTop: 5 }}>Simulated data</span>
          </header>
          <div className="flex flex-wrap" style={{ marginTop: 26, minHeight: 124 }}>
            {p.figure && (
              <p className="j whitespace-nowrap" style={{ minWidth: 228, fontSize: 88, lineHeight: '88px', fontWeight: 600, letterSpacing: '-.045em' }}>
                {p.figure}
              </p>
            )}
            <h2 className="j" style={{ marginTop: 4, flex: '1 1 300px', maxWidth: 620, fontSize: 30, lineHeight: '40px', fontWeight: 600 }}>
              {p.sentence}
            </h2>
          </div>
          {p.middle}
          <dl style={{ marginTop: 22 }}>
            {p.rows.map((r) => (
              <div key={r.label} className="today-row">
                <dt className="dm">{r.label}</dt>
                <dd>{r.text}</dd>
                <dd>
                  {r.link && (
                    <Link to={r.link[1]} className="lk">
                      {r.link[0]}
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {p.note && (
            <p className="dm" style={{ marginTop: 12, fontSize: 12 }}>
              {p.note}
            </p>
          )}
        </section>
        <section aria-label="Right now" className="flex-1" style={{ padding: '24px 24px 30px', background: '#0E192A' }}>
          <h2 className="j" style={{ fontSize: 26, lineHeight: '32px', fontWeight: 600 }}>
            {p.now}
          </h2>
          <ul className="today-drones">
            {p.drones.map((d) => (
              <li key={d.id} style={{ height: 150, textAlign: 'center' }}>
                <div className="relative mx-auto" style={{ width: 108 }}>
                  <Svg xml={scenes[d.mark]} />
                  {d.mark === 'charging' && (
                    <span className="absolute" style={{ left: 24, top: 82, width: 60, height: 5, borderRadius: 2.5, background: '#24344D' }}>
                      <span className="block h-full" style={{ width: `${d.battery ?? 0}%`, borderRadius: 2.5, background: '#A99DFF' }} />
                    </span>
                  )}
                </div>
                <p className="s truncate" style={{ marginTop: 6 }}>
                  {d.name}
                </p>
                <p className="dm n" style={{ fontSize: 12 }}>
                  {d.sub}
                </p>
              </li>
            ))}
          </ul>
          <p className="j" style={{ marginTop: 34, paddingTop: 24, borderTop: '1px solid #24344D', fontSize: 22, lineHeight: '30px', fontWeight: 600 }}>
            {p.orders}
          </p>
        </section>
      </div>
      {p.ask}
    </div>
  );
}

export function AskView(p: {
  children?: ReactNode;
  ideas: string[];
  onAsk: (q: string) => void;
  busy?: boolean;
  value: string;
  onChange: (v: string) => void;
  input?: RefObject<HTMLInputElement>;
  past?: string[];
}) {
  const send = (e: FormEvent) => {
    e.preventDefault();
    p.onAsk(p.value);
  };
  return (
    <aside aria-label="Ask your data" className="ask">
      <div className="flex justify-between" style={{ padding: '18px 24px 0' }}>
        <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
          Ask your data
        </h2>
        <p className="dm flex items-center" style={{ height: 18, marginTop: 5, gap: 6, fontSize: 12 }}>
          <Icon d={LOCK} size={14} color="#9FB0C7" />
          Reads only
        </p>
      </div>
      <div className="min-h-0 flex-1 overflow-auto" style={{ padding: '38px 24px 16px' }} aria-live="polite">
        {p.children}
      </div>
      <ul style={{ margin: '0 24px', paddingBottom: 22 }}>
        {p.ideas.map((q) => (
          <li key={q} style={{ borderTop: '1px solid #24344D' }}>
            <button type="button" className="dm w-full text-left hover:underline" style={{ height: 36 }} disabled={p.busy} onClick={() => p.onAsk(q)}>
              {q}
            </button>
          </li>
        ))}
      </ul>
      <form className="ask-box" onSubmit={send}>
        <input
          ref={p.input}
          aria-label="Your question"
          aria-keyshortcuts="Control+K"
          placeholder="Ask about orders, stock or flights"
          maxLength={300}
          list="past-questions"
          value={p.value}
          onChange={(e) => p.onChange(e.target.value)}
        />
        <datalist id="past-questions">
          {p.past?.map((q) => <option key={q} value={q} />)}
        </datalist>
        <button aria-label="Ask" disabled={p.busy} className="grid flex-none place-items-center" style={{ width: 40, height: 40, borderRadius: 10, background: '#FF9F1C', color: '#0E1B2C' }}>
          <Icon d={SEND} width={2.4} />
        </button>
      </form>
    </aside>
  );
}

export const Asked = ({ children, first }: { children: string; first?: boolean }) => (
  <p className="s" style={{ marginLeft: 64, ...(first ? {} : { marginTop: 14, paddingTop: 20, position: 'relative' }), fontSize: 15, lineHeight: '22px', textAlign: 'right' }}>
    {!first && <span aria-hidden="true" className="absolute" style={{ left: -64, right: 0, top: 0, height: 1, background: '#24344D' }} />}
    {children}
  </p>
);

export function Answered(p: {
  text: string;
  columns: { label: string; right?: boolean; bar?: boolean }[];
  rows: { cells: string[]; share?: number }[];
  sql: string;
  ms: number;
  note?: string;
}) {
  const long = p.text.length > 110;
  return (
    <>
      <p className={long ? '' : 'j'} style={long ? { marginTop: 24, fontSize: 15, lineHeight: '23px' } : { marginTop: 42, fontSize: 24, lineHeight: '32px', fontWeight: 600 }}>
        {p.text}
      </p>
      {p.rows.length > 0 && (
        <div className="overflow-auto" style={{ marginTop: long ? 20 : 50, maxHeight: 340 }}>
          <table className="ask-table">
            <thead className="dm">
              <tr>
                {p.columns.map((c) => (
                  <th key={c.label} className={c.right ? 'right' : c.bar ? 'bar' : ''}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r, i) => (
                <tr key={i}>
                  {r.cells.map((v, n) => (
                    <td key={n} className={p.columns[n].right ? 'right n' : p.columns[n].bar ? 'bar n' : ''}>
                      {p.columns[n].bar ? (
                        <span className="flex items-center gap-2">
                          <span style={{ width: 100 * (r.share ?? 0), height: 8, flex: 'none', borderRadius: '0 4px 4px 0', background: '#5B9BFF' }} />
                          <b>{v}</b>
                        </span>
                      ) : (
                        v
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <details className="ask-sql">
        <summary className="dm">
          <Icon d="M9 6l6 6-6 6" size={16} color="#9FB0C7" />
          Show SQL, {p.ms} ms
        </summary>
        <pre>{p.sql}</pre>
      </details>
      {p.note && (
        <p className="flex items-center" style={{ marginTop: 14, gap: 10, color: '#FFE3A3' }}>
          <span className="flex-none" style={{ width: 18, height: 3, background: '#FFC24D' }} />
          {p.note}
        </p>
      )}
    </>
  );
}

export const Refused = ({ text, idea, onAsk, busy }: { text: string; idea: string; onAsk: (q: string) => void; busy?: boolean }) => (
  <>
    <p style={{ marginTop: 14, fontSize: 15, lineHeight: '23px' }}>{text} You could ask this instead:</p>
    <button type="button" className="ask-idea" disabled={busy} onClick={() => onAsk(idea)}>
      {idea}
      <Icon d="M5 12h14M13 6l6 6-6 6" size={18} color="#E8EEF7" />
    </button>
  </>
);
