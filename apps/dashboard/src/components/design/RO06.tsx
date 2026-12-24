// RO-06 the peak-time forecast and RO-07 when it failed. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Icon } from './Svg';

export interface HourRange {
  hour: number;
  low: number;
  mid: number;
  high: number;
  /** Orders that came in; missing for hours that are not over. */
  came?: number | null;
}
export interface Block {
  from: number;
  to: number;
  drones: number;
  operators: number;
  peak?: boolean;
  past?: boolean;
}

const hh = (h: number) => String(h).padStart(2, '0');
const missed = (p: HourRange) => p.came != null && (p.came < Math.floor(p.low) || p.came > p.high);
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const Axis = ({ x, right, y, max, unit }: { x: number; right: number; y: number; max: number; unit: number }) => (
  <>
    {Array.from({ length: 5 }, (_, i) => (i * max) / 4).map((v) => (
      <g key={v}>
        <path d={`M${x} ${y - v * unit}H${right}`} stroke={v ? '#18263B' : '#5C7294'} />
        <text x={x - 12} y={y - v * unit + 4} fontSize="12" fill="#9FB0C7" textAnchor="end">
          {v}
        </text>
      </g>
    ))}
  </>
);
const Now = ({ x, y, bottom, label }: { x: number; y: number; bottom: number; label: string }) => (
  <>
    <path d={`M${x} ${y + 10}V${bottom}`} stroke="#fff" strokeWidth="2" />
    <rect x={x - 23} y={y} width="46" height="20" rx="5" fill="#fff" />
    <text x={x} y={y + 14.5} fontSize="12" fontWeight="700" fill="#0E1B2C" textAnchor="middle">
      {label}
    </text>
  </>
);
/** The axis top: a multiple of 20 that holds every range. */
const top = (points: HourRange[]) => Math.max(20, Math.ceil((Math.max(...points.map((p) => Math.max(p.high, p.came ?? 0))) - 0.5) / 20) * 20);

/** Forecast range per hour with what came in. `old` draws the dashed, older forecast. */
function RangeChart({ points, peak, now, old }: { points: HourRange[]; peak: number; now?: { at: number; label: string }; old?: boolean }) {
  const [x0, right, y, height, pill, viewW] = old ? [96, 708, 258, 192, 8, 720] : [112, 1012, 266, 232, 0, 1032];
  const step = (right - x0) / Math.max(1, points.length);
  const w = Math.min(old ? 22 : 30, step * 0.65);
  const max = top(points);
  const unit = height / max;
  const first = points[0]?.hour ?? 0;
  return (
    <svg viewBox={`0 0 ${viewW} 300`} role="img" aria-label={`Forecast range for each hour. Busiest at ${hh(peak)}:00.`} style={{ display: 'block', width: '100%', maxWidth: viewW, overflow: 'visible' }}>
      <Axis x={x0} right={right} y={y} max={max} unit={unit} />
      {points.map((p, i) => {
        const cx = x0 + (i + 0.5) * step;
        const past = old ? now && p.hour + 1 <= now.at : p.came != null;
        const isPeak = p.hour === peak;
        const rect = isPeak && !past ? { fill: '#5B4A1E', stroke: '#FFC24D' } : past ? { fill: '#26374F', stroke: old ? '#7F9CC6' : undefined } : { fill: old ? '#22344F' : '#34496B', stroke: '#7F9CC6' };
        return (
          <g key={p.hour}>
            <title>{`${hh(p.hour)}:00, forecast ${Math.floor(p.low)} to ${Math.floor(p.high)}${p.came == null ? '' : `, ${p.came} came in`}`}</title>
            <rect x={cx - w / 2} y={y - p.high * unit} width={w} height={(p.high - p.low) * unit} rx={old ? 7 : 9} strokeWidth={old ? 1.6 : 1.8} strokeDasharray={old ? '4 4' : undefined} opacity={old && past ? 0.6 : 1} {...rect} />
            <path d={`M${cx - w / 2 + 4} ${y - p.mid * unit}h${w - 8}`} stroke={isPeak && !past ? '#FFE3A3' : '#9FB0C7'} strokeWidth="3" strokeLinecap="round" />
            {p.came != null && <circle cx={cx} cy={y - p.came * unit} r="7" fill={missed(p) ? '#FFC24D' : '#5B9BFF'} stroke="#0A1320" strokeWidth="2.5" />}
            {missed(p) && (
              <text x={cx + 18} y={y - p.came! * unit + 4.5} fontSize="13" fontWeight="700" fill="#FFE3A3">
                {p.came}
              </text>
            )}
            <text x={cx} y={y + (old ? 20 : 22)} fontSize="12" fontWeight={isPeak ? 700 : 400} fill={isPeak ? '#E8EEF7' : '#9FB0C7'} textAnchor="middle">
              {hh(p.hour)}
            </text>
          </g>
        );
      })}
      {now && now.at > first && <Now x={x0 + (now.at - first) * step} y={pill} bottom={y} label={now.label} />}
    </svg>
  );
}

const Person = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 13)`} fill="#E8EEF7">
    <circle cx="0" cy="4" r="4" />
    <path d="M-7 18c0-6 3-8 7-8s7 2 7 8z" />
  </g>
);

/** Drones and operators to have ready, under the hours they are for. */
function Ready({ blocks, first, hours }: { blocks: Block[]; first: number; hours: number }) {
  const step = 900 / hours;
  return (
    <svg viewBox="0 0 1032 68" role="img" aria-label={blocks.map((b) => `${hh(b.from)}:00, ${plural(b.drones, 'drone')} and ${plural(b.operators, 'operator')}`).join('. ')} style={{ display: 'block', width: '100%', maxWidth: 1032, overflow: 'visible' }}>
      {blocks.map((b) => {
        const x = 114 + (b.from - first) * step;
        const w = (b.to - b.from) * step - 4;
        const small = w < 160;
        const gap = Math.min(small ? 20 : 23, (w - 20) / b.drones);
        return (
          <g key={b.from}>
            <rect x={x} y="0" width={w} height="66" rx="10" fill={b.peak ? '#2A2413' : '#18263B'} stroke={b.peak ? '#FFC24D' : undefined} strokeWidth="1.8" />
            {Array.from({ length: b.drones }, (_, i) => {
              const cx = x + 20 + i * gap;
              return <rect key={i} x={cx - 4.95} y="17.05" width="9.9" height="9.9" rx="2" transform={`rotate(45 ${cx} 22)`} fill={b.past ? '#5D6F9A' : '#A99DFF'} />;
            })}
            {!small && Array.from({ length: b.operators }, (_, i) => <Person key={i} x={x + w - 20 - i * 18} />)}
            <text x={x + 12} y="53" fontSize="13" fontWeight="600" fill={b.peak ? '#FFE3A3' : '#E8EEF7'}>
              {w < 110 ? `${b.drones}, ${b.operators} op.` : small ? `${plural(b.drones, 'drone')}, ${b.operators} op.` : `${plural(b.drones, 'drone')}, ${plural(b.operators, 'operator')}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
/** `share` of the busiest hour picks the colour. */
const shade = (share: number) => (share < 0.18 ? '#14243A' : share < 0.34 ? '#1D3B63' : share < 0.53 ? '#28619F' : share < 0.72 ? '#5B9BFF' : '#CFE2FF');

function Week({ values, first, today, max }: { values: number[][]; first: number; today: number; max: number }) {
  const n = values[0]?.length ?? 0;
  const step = 900 / Math.max(1, n);
  return (
    <svg viewBox="0 0 1032 216" role="img" aria-label="How busy each hour is, by weekday" style={{ display: 'block', width: '100%', maxWidth: 1032, overflow: 'visible' }}>
      {values.map((row, d) => (
        <g key={d}>
          <text x="100" y={18 + d * 27} fontSize="12" fontWeight={d === today ? 700 : 400} fill={d === today ? '#E8EEF7' : '#9FB0C7'} textAnchor="end">
            {DAYS[d]}
            {d === today && ', today'}
          </text>
          {row.map((v, h) => (
            <g key={h}>
              <rect x={113 + h * step} y={1 + d * 27} width={step - 2} height="25" rx="3" fill={shade(v / max)} />
              <text x={112 + (h + 0.5) * step} y={18 + d * 27} fontSize="12" fontWeight="500" fill={v / max < 0.53 ? '#DCE8FB' : '#0E1B2C'} textAnchor="middle">
                {v}
              </text>
            </g>
          ))}
        </g>
      ))}
      {Array.from({ length: n }, (_, h) => (
        <text key={h} x={112 + (h + 0.5) * step} y="208" fontSize="12" fill="#9FB0C7" textAnchor="middle">
          {hh(first + h)}
        </text>
      ))}
    </svg>
  );
}

const Dot = ({ fill }: { fill: string }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <circle cx="7" cy="7" r="6" fill={fill} />
  </svg>
);

const Head = ({ note, children }: { note?: string; children?: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-4" style={{ minHeight: 28 }}>
    <p className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
      Peak time
    </p>
    <span className="sim">Simulated data</span>
    <span className="dm n">{note}</span>
    {children}
  </div>
);

export interface Tab {
  label: string;
  on: boolean;
  onPick: () => void;
}
export function PeakView(p: {
  note?: string;
  tabs: Tab[];
  pick?: ReactNode;
  headline: string;
  text: string;
  points: HourRange[];
  peak: number;
  now?: { at: number; label: string };
  blocks: Block[];
  blocksNote?: string;
  week: { title: string; values: number[][]; today: number; max: number };
  foot?: string;
  trust: { big: string; text: string; misses: { title: string; text: string }[]; errors?: { ours: number; simple: number; note: string } };
  plan?: { title: string; text: string; actions: ReactNode };
}) {
  const first = p.points[0]?.hour ?? 0;
  return (
    <div className="op peak">
      <div className="min-w-0" style={{ paddingBottom: 24 }}>
        <header className="flex items-start justify-between gap-4" style={{ padding: '18px 24px 0' }}>
          <Head note={p.note} />
          <div className="flex items-center gap-3" style={{ marginTop: -4 }}>
            {p.pick}
            <div role="radiogroup" aria-label="Show" className="seg">
              {p.tabs.map((t) => (
                <button key={t.label} type="button" role="radio" aria-checked={t.on} onClick={t.onPick}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </header>
        <h1 className="j n" style={{ padding: '4px 24px 0', fontSize: 34, lineHeight: '42px', fontWeight: 600 }}>
          {p.headline}
        </h1>
        <p className="n dm" style={{ padding: '2px 24px 0', minHeight: 24, fontSize: 15, lineHeight: '22px' }}>
          {p.text}
        </p>
        <div className="relative" style={{ marginTop: 14 }}>
          <b className="s absolute" style={{ left: 24, top: 0 }}>
            Orders
            <br />
            an hour
          </b>
          <RangeChart points={p.points} peak={p.peak} now={p.now} />
          <p className="dm flex flex-wrap" style={{ padding: '1px 0 0 112px', gap: '4px 24px', minHeight: 20 }}>
            <span className="flex items-center gap-2">
              <svg width="14" height="20" viewBox="0 0 14 20" aria-hidden="true">
                <rect x="1" y="1" width="12" height="18" rx="5" fill="#34496B" stroke="#7F9CC6" strokeWidth="1.5" />
                <path d="M4 10h6" stroke="#9FB0C7" strokeWidth="2.5" />
              </svg>
              forecast, should hold 8 times in 10
            </span>
            <span className="flex items-center gap-2">
              <Dot fill="#5B9BFF" />
              what came in
            </span>
            <span className="flex items-center gap-2">
              <Dot fill="#FFC24D" />
              came in outside the range
            </span>
          </p>
        </div>
        <div className="relative" style={{ marginTop: 19, minHeight: 68 }}>
          <b className="s absolute" style={{ left: 24, top: 4 }}>
            Have
            <br />
            ready
          </b>
          {p.blocks.length ? <Ready blocks={p.blocks} first={first} hours={p.points.length} /> : <p className="dm" style={{ padding: '6px 0 0 114px' }}>{p.blocksNote}</p>}
        </div>
        <h2 className="s" style={{ padding: '22px 24px 8px', fontSize: 15, lineHeight: '22px' }}>
          {p.week.title}
        </h2>
        <Week values={p.week.values} first={first} today={p.week.today} max={p.week.max} />
        {p.foot && (
          <p className="dm" style={{ padding: '26px 28px 0 24px', lineHeight: '19px' }}>
            {p.foot}
          </p>
        )}
      </div>
      <section aria-label="Trust" style={{ background: '#111C2E', padding: '20px 24px' }}>
        <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
          How far to trust it
        </h2>
        <p className="j n" style={{ marginTop: 10, fontSize: 64, lineHeight: '70px', fontWeight: 600, letterSpacing: '-.04em' }}>
          {p.trust.big}
        </p>
        <p className="dm" style={{ marginTop: 4, fontSize: 15, lineHeight: '22px' }}>
          {p.trust.text}
        </p>
        {p.trust.misses.length > 0 && (
          <>
            <h3 className="s" style={{ marginTop: 28, fontSize: 15, lineHeight: '22px' }}>
              Where it missed today
            </h3>
            <ul className="n" style={{ marginTop: 8, marginBottom: 30, fontSize: 14, lineHeight: '20px' }}>
              {p.trust.misses.map((m) => (
                <li key={m.title} style={{ borderTop: '1px solid #24344D', padding: '10px 0' }}>
                  <b className="s">{m.title}</b>
                  <span className="dm block">{m.text}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {p.trust.errors && (
          <div style={{ marginTop: 24, borderTop: '1px solid #24344D', paddingTop: 15, paddingBottom: 18 }}>
            <h3 className="s" style={{ marginBottom: 8, fontSize: 15, lineHeight: '22px' }}>
              Orders off in a usual hour
            </h3>
            {([['This forecast', p.trust.errors.ours, '#5B9BFF'], ['Simple guess', p.trust.errors.simple, '#5C7294']] as const).map(([label, v, color]) => (
              <div key={label} className="flex items-center gap-2.5" style={{ height: 30, fontSize: 14 }}>
                <span className="dm" style={{ width: 96 }}>
                  {label}
                </span>
                <span style={{ height: 10, borderRadius: '0 5px 5px 0', background: color, width: (110 * v) / Math.max(p.trust.errors!.ours, p.trust.errors!.simple, 0.1) }} />
                <b className="s n">{v}</b>
              </div>
            ))}
            <p className="dm" style={{ marginTop: 8, lineHeight: '19px' }}>
              {p.trust.errors.note}
            </p>
          </div>
        )}
        {p.plan && (
          <div style={{ borderTop: '1px solid #24344D', paddingTop: 15 }}>
            <h3 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
              {p.plan.title}
            </h3>
            <p className="n dm" style={{ marginTop: 6, fontSize: 15, lineHeight: '22px' }}>
              {p.plan.text}
            </p>
            <div className="grid gap-3" style={{ marginTop: 18 }}>
              {p.plan.actions}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export interface JobStep {
  title: string;
  text: string;
  state: 'done' | 'stopped' | 'waiting';
}

export function PeakFailedView(p: {
  note?: string;
  headline: ReactNode;
  steps?: JobStep[];
  /** Shown where the steps would be when the API does not say how far it got. */
  text?: string;
  art: ReactNode;
  run?: { label: string; disabled?: boolean; onClick: () => void };
  runNote: string;
  today: { title: string; text: string; points?: HourRange[]; peak?: number; now?: { at: number; label: string }; blocks?: Block[] };
  next: { title: string; text: string; note: string };
  touches?: { title: string; text: string; bad?: boolean }[];
}) {
  const stop = p.steps?.findIndex((s) => s.state === 'stopped') ?? -1;
  return (
    <div className="op flex h-full flex-col overflow-auto" style={{ background: '#0A1320' }}>
      <div className="peak-failed flex-none">
        <div>
          <Head note={p.note} />
          <h1 className="j n" style={{ marginTop: 10, fontSize: 34, lineHeight: '43px', fontWeight: 600 }}>
            {p.headline}
          </h1>
          {p.text && (
            <p className="dm" style={{ marginTop: 16, maxWidth: 620, fontSize: 15, lineHeight: '23px' }}>
              {p.text}
            </p>
          )}
          {p.steps && (
            <ol className="relative flex" style={{ marginTop: 30, width: 800 }}>
              <svg width="800" height="32" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                {stop > 0 && (
                  <g stroke="#3DD68C" strokeLinecap="round">
                    <path d={`M12 16H${stop * 158 - 14}`} strokeWidth="5" />
                    <path d={`M${stop * 158 - 14} 16l9-9M${stop * 158 - 14} 16l5 9`} strokeWidth="3" />
                  </g>
                )}
                <path d={`M${stop * 158 + 38} 16H${(p.steps.length - 1) * 158 - 2}`} stroke="#5C7294" strokeWidth="4" strokeDasharray="0 11" strokeLinecap="round" />
                {p.steps.map((s, i) => {
                  const x = i * 158;
                  if (s.state === 'done')
                    return (
                      <g key={i}>
                        <circle cx={x + 12} cy="16" r="9" fill="#3DD68C" />
                        <path d={`M${x + 8} 16l3 3 5.5-6`} stroke="#0E1B2C" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                    );
                  if (s.state === 'stopped')
                    return (
                      <g key={i}>
                        <rect x={x} y="4" width="24" height="24" rx="6" fill="#FFC24D" />
                        <path d={`M${x + 12} 9.5v8M${x + 12} 22v.1`} stroke="#0E1B2C" strokeWidth="3.5" strokeLinecap="round" />
                      </g>
                    );
                  return <circle key={i} cx={x + 12} cy="16" r="7.5" fill="#0A1320" stroke="#5C7294" strokeWidth="2.5" />;
                })}
              </svg>
              {p.steps.map((s) => (
                <li key={s.title} style={{ width: 150, marginRight: 8, paddingTop: 34 }}>
                  <b className="s block whitespace-nowrap" style={{ fontSize: 14, lineHeight: '20px', color: { done: '#E8EEF7', stopped: '#FFE3A3', waiting: '#9FB0C7' }[s.state] }}>
                    {s.title}
                  </b>
                  <span className="n dm block">{s.text}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div>
          {p.art}
          <div className="flex items-start gap-5" style={{ marginTop: 32 }}>
            {p.run && (
              <button type="button" className="mb flex-none" style={{ width: 196, height: 48, borderRadius: 12, fontSize: 15, gap: 10 }} disabled={p.run.disabled} onClick={p.run.onClick}>
                <Icon d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" />
                {p.run.label}
              </button>
            )}
            <p className="n dm" style={{ marginTop: 2, lineHeight: '19px' }}>
              {p.runNote}
            </p>
          </div>
        </div>
      </div>
      <div className="peak-days flex-1" style={{ borderTop: '1px solid #24344D' }}>
        <section className="relative">
          <div style={{ padding: '21px 0 0 96px' }}>
            <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
              {p.today.title}
            </h2>
            <p className="dm n" style={{ fontSize: 14, lineHeight: '20px' }}>
              {p.today.text}
            </p>
          </div>
          <b className="s absolute" style={{ left: 24, top: 83 }}>
            Orders
            <br />
            an hour
          </b>
          <div style={{ marginTop: 14 }}>{p.today.points ? <RangeChart old points={p.today.points} peak={p.today.peak ?? -1} now={p.today.now} /> : <Blank x={96} />}</div>
          {p.today.blocks && (
            <div className="relative" style={{ height: 52 }}>
              <b className="s absolute" style={{ left: 24, top: 4 }}>
                Have
                <br />
                ready
              </b>
              {p.today.blocks.map((b) => {
                const small = b.to - b.from < 3;
                return (
                  <div key={b.from} className="absolute" style={{ left: 98 + (b.from - 6) * 34, top: 1, width: (b.to - b.from) * 34 - 4, height: 50, borderRadius: 9, background: '#18263B', padding: small ? '7px 0' : '7px 10px', lineHeight: '19px', textAlign: small ? 'center' : undefined }}>
                    <b className="s block">{small ? `${b.drones} dr.` : plural(b.drones, 'drone')}</b>
                    <span className="dm">{small ? `${b.operators} op.` : plural(b.operators, 'operator')}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <section>
          <div style={{ padding: '21px 0 0 24px' }}>
            <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
              {p.next.title}
            </h2>
            <p className="dm" style={{ fontSize: 14, lineHeight: '20px' }}>
              {p.next.text}
            </p>
          </div>
          <div style={{ marginTop: 14 }}>
            <Blank x={24} />
          </div>
          <div className="dm grid place-items-center" style={{ height: 50, margin: '1px 15px 0 26px', borderRadius: 9, border: '1.6px dashed #3A4E6C' }}>
            {p.next.note}
          </div>
        </section>
      </div>
      {p.touches && (
        <section aria-label="What still works" className="flex-none" style={{ minHeight: 130, background: '#111C2E', padding: '20px 24px' }}>
          <h2 className="j" style={{ fontSize: 17, lineHeight: '26px', fontWeight: 600 }}>
            What this touches
          </h2>
          <ul className="grid gap-6" style={{ marginTop: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', fontSize: 14, lineHeight: '21px' }}>
            {p.touches.map((t) => (
              <li key={t.title} className="flex gap-3">
                <Icon width={2.2} color={t.bad ? '#FFC24D' : '#3DD68C'} d={t.bad ? 'M12 3l10 17.5H2zM12 9.5v5M12 17.5h.01' : 'M4 12.5l5.5 5.5L20 7'} />
                <span>
                  <b className="s block">{t.title}</b>
                  <span className="dm n">{t.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** A day with no forecast. */
const Blank = ({ x }: { x: number }) => (
  <svg viewBox={`0 0 ${x + 624} 300`} aria-hidden="true" style={{ display: 'block', width: '100%', maxWidth: x + 624 }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${x} ${258 - i * 48}h612`} stroke={i ? '#18263B' : '#5C7294'} strokeDasharray="3 5" />
    ))}
    {Array.from({ length: 18 }, (_, i) => (
      <g key={i}>
        <rect x={x + 6 + i * 34} y="224" width="22" height="30" rx="7" fill="none" stroke="#3A4E6C" strokeWidth="1.6" strokeDasharray="3 5" />
        <text x={x + 17 + i * 34} y="278" fontSize="12" fill="#8496B0" textAnchor="middle">
          {hh(i + 6)}
        </text>
      </g>
    ))}
  </svg>
);
