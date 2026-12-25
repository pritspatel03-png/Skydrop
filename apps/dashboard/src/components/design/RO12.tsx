// RO-12 pitch metrics and RO-13 demo control. Sizes and colours are the design's.
import { Link } from 'react-router-dom';
import { Top } from './RO10';
import { Icon, Svg } from './Svg';
import { scenes as marks } from './scenes-ro09';
import { scenes as pitch } from './scenes-ro12';

export interface Metric {
  title: string;
  /** Printed after "Simulated data." on the page, the slide and the export. */
  note: string;
  ours: [number, string];
  other: [number, string];
  modes?: boolean;
  slide?: { title: string; note: string };
}
const Band = ({ children }: { children: string }) => (
  <p role="note" className="flex-none" style={{ background: '#E8EEF7', color: '#0E1B2C', fontSize: 15, lineHeight: '36px', fontWeight: 600, textAlign: 'center' }}>
    {children}
  </p>
);
const Bars = ({ m, paper }: { m: Metric; paper?: boolean }) => {
  const max = Math.max(m.ours[0], m.other[0]);
  const full = paper ? 300 : 210;
  const colors = m.modes ? [paper ? '#7C6CF2' : '#A99DFF', '#FFC53D'] : [paper ? '#1659D6' : '#5B9BFF', '#5C7294'];
  return (
    <>
      {[m.ours, m.other].map(([v, label], i) => (
        <span key={i} className="n flex items-center gap-2.5 whitespace-nowrap" style={{ height: paper ? 60 : 24, fontSize: paper ? 17 : 14, fontWeight: i ? 600 : 700, color: paper ? '#0E1B2C' : i ? '#9FB0C7' : '#E8EEF7' }}>
          <span style={{ width: (full * v) / max, height: paper ? 26 : 12, borderRadius: 2, background: colors[i] }} />
          {label}
        </span>
      ))}
    </>
  );
};

export function PitchView(p: { tag?: string; note?: string; headline: string; rows: Metric[]; chosen: number; onPick: (i: number) => void; foot: string; say: string; status?: string; exportHref?: string; onCopy: () => void }) {
  const m = p.rows[p.chosen];
  return (
    <div className="op flex h-full flex-col overflow-auto" style={{ background: '#0A1320' }}>
      <Band>Demo mode. All data is simulated.</Band>
      <header className="flex-none" style={{ padding: '10px 24px 30px' }}>
        <Top title="Pitch metrics" tag={p.tag} note={p.note} />
        <h1 className="j n" style={{ marginTop: 6, fontSize: 32, lineHeight: '40px', fontWeight: 600 }}>
          {p.headline}
        </h1>
      </header>
      <div className="pitch flex-1">
        <div>
          <ul>
            {p.rows.map((r, i) => (
              <li key={r.title}>
                <button type="button" aria-pressed={i === p.chosen} className="pitch-row" onClick={() => p.onPick(i)}>
                  <span>
                    <b className="s n block" style={{ fontSize: 16, lineHeight: '23px' }}>
                      {r.title}
                    </b>
                    <span className="block" style={{ marginTop: 1, maxWidth: 420, lineHeight: '19px', color: i === p.chosen ? '#C7D3E6' : '#9FB0C7' }}>
                      <b className="s">Simulated data.</b> {r.note}
                    </span>
                  </span>
                  <span style={{ paddingTop: 12 }}>
                    <Bars m={r} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="dm" style={{ padding: '14px 24px 20px', fontSize: 14, lineHeight: '21px' }}>
            {p.foot}
          </p>
        </div>
        <section aria-label="Slide preview" style={{ background: '#111C2E', padding: '16px 24px 24px' }}>
          <h2 className="s" style={{ fontSize: 15, lineHeight: '22px' }}>
            How it leaves this page
          </h2>
          <article className="relative" style={{ marginTop: 10, maxWidth: 512, height: 470, borderRadius: 4, background: '#FAF8F4', color: '#0E1B2C' }}>
            <h3 className="j" style={{ position: 'absolute', left: 36, top: 28, width: 440, fontSize: 30, lineHeight: '36px', fontWeight: 700 }}>
              {m.slide?.title ?? m.title}
            </h3>
            {p.chosen === 0 ? (
              <Svg xml={pitch.race} style={{ position: 'absolute', left: 0, top: 14 }} />
            ) : (
              <div style={{ position: 'absolute', left: 36, top: 160 }}>
                <Bars m={m} paper />
              </div>
            )}
            <div style={{ position: 'absolute', left: 36, right: 36, top: 318, borderTop: '2px solid #0E1B2C', paddingTop: 10, fontSize: 14, lineHeight: '21px' }}>
              <b style={{ fontSize: 15 }}>Simulated data, not real flights</b>
              <p style={{ marginTop: 4, color: '#4A5568' }}>{m.slide?.note ?? m.note}</p>
            </div>
          </article>
          <div className="flex flex-wrap gap-3" style={{ marginTop: 24 }}>
            <a className="mb" download="metrics.md" href={p.exportHref ?? '#'} style={{ width: 300, height: 52, borderRadius: 12, fontSize: 15, gap: 10 }}>
              <Icon d="M12 3v12M7 10l5 5 5-5M4 16v4h16v-4" />
              Export all to metrics.md
            </a>
            <button type="button" className="ob" style={{ width: 200, height: 52, borderRadius: 12, fontSize: 14, gap: 8 }} onClick={p.onCopy}>
              <Icon size={18} d="M10 8h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM16 5V3H4v13h1.5" />
              <span role="status">{p.status || 'Copy this slide'}</span>
            </button>
          </div>
          <p className="dm" style={{ marginTop: 20, maxWidth: 500, fontSize: 14, lineHeight: '21px' }}>
            {p.say}
          </p>
          <p className="flex" style={{ marginTop: 26, gap: 20, fontSize: 14, lineHeight: '20px' }}>
            <Link to="/compare" className="lk">
              Check the assumptions
            </Link>
            <Link to="/demo" className="lk">
              Demo control
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export interface SceneCard {
  id: string;
  art: string;
  title: string;
  text: string;
  play: string;
}
/** A step on the line; `x` is its place in the 920 px drawing. */
export interface Beat {
  x: number;
  title: string;
  text?: string;
  above?: boolean;
}
export function DemoView(p: {
  tag?: string;
  note?: string;
  band: string;
  headline: string;
  scenes: SceneCard[];
  playing?: string;
  onPlay: (id: string) => void;
  onStop: () => void;
  /** The line of the scene that plays, up to `at`. */
  beats: Beat[];
  at: number;
  hint: string;
  log: { time: string; text: string }[];
  speed: number;
  onSpeed: (n: number) => void;
  speedText: string;
  resetText: string;
  resets: string[];
  onReset: () => void;
}) {
  const last = p.beats.length - 1;
  return (
    <div className="op flex h-full flex-col overflow-auto" style={{ background: '#0A1320' }}>
      <Band>{p.band}</Band>
      <header className="flex-none" style={{ padding: '10px 24px 28px' }}>
        <Top title="Demo control" tag={p.tag} note={p.note}>
          <Link to="/metrics" className="lk">
            Pitch metrics
          </Link>
        </Top>
        <h1 className="j n" style={{ marginTop: 6, fontSize: 36, lineHeight: '44px', fontWeight: 600 }}>
          {p.headline}
        </h1>
      </header>
      <ul className="demo-scenes flex-none">
        {p.scenes.map((s) => (
          <li key={s.id} style={{ width: 180 }}>
            <Svg xml={s.art} style={p.playing === s.id ? { outline: '3px solid #E8EEF7', outlineOffset: 3, borderRadius: 8 } : undefined} />
            <h2 className="s" style={{ marginTop: 14, fontSize: 16, lineHeight: '22px' }}>
              {s.title}
            </h2>
            <p className="dm" style={{ height: 36 }}>
              {s.text}
            </p>
            {p.playing === s.id ? (
              <p className="s" style={{ marginTop: 8, fontSize: 14, lineHeight: '36px' }}>
                Playing now
              </p>
            ) : (
              <button type="button" className="ob" style={{ marginTop: 8, gap: 8 }} disabled={!!p.playing} aria-label={`Play ${s.title}`} onClick={() => p.onPlay(s.id)}>
                <Icon size={16} d="M8 5l11 7-11 7z" />
                {s.play}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="demo-low flex-1">
        <section aria-label="Playing now" style={{ background: '#111C2E', padding: '20px 24px' }}>
          <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
            What the audience sees, in order
          </h2>
          <div className="relative" style={{ height: 124, margin: '12px -24px 0', width: 920 }}>
            {p.beats.length > 0 && (
              <>
                <svg width="920" height="60" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                  <path d={`M36 34H${Math.max(36.1, p.at)}`} stroke="#A99DFF" strokeWidth="6" strokeLinecap="round" />
                  {p.at < p.beats[last].x && <path d={`M${p.at + 14} 34H${p.beats[last].x}`} stroke="#5C7294" strokeWidth="4" strokeDasharray="0 11" strokeLinecap="round" />}
                  {p.beats.map((b) => (
                    <g key={b.title}>
                      <circle cx={b.x} cy="34" r="7" fill={b.x <= p.at ? '#E8EEF7' : '#111C2E'} stroke={b.x <= p.at ? '#111C2E' : '#8496B0'} strokeWidth="2.5" />
                      {b.above && (
                        <text x={b.x} y="16" fontSize="13" fontWeight="600" fill="#9FB0C7" textAnchor="middle">
                          {b.title}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
                {p.at < p.beats[last].x && <Svg xml={marks.home} className="[&>svg]:h-full [&>svg]:w-full" style={{ position: 'absolute', left: p.at - 17, top: 17, width: 34, height: 34 }} />}
                <ol>
                  {p.beats.map(
                    (b, i) =>
                      !b.above && (
                        <li key={b.title} className="absolute" style={{ top: 62, width: i === last ? 140 : 160, left: i === 0 ? 24 : i === last ? 756 : b.x - 80, textAlign: i === 0 ? 'left' : i === last ? 'right' : 'center' }}>
                          <b className="s block" style={{ color: b.x <= p.at ? '#E8EEF7' : '#9FB0C7' }}>
                            {b.title}
                          </b>
                          <span className="dm">{b.text}</span>
                        </li>
                      ),
                  )}
                </ol>
              </>
            )}
          </div>
          <div className="flex items-center" style={{ gap: 18 }}>
            <button type="button" className="ob flex-none" style={{ width: 170, height: 44, fontSize: 14, gap: 8 }} disabled={!p.playing} onClick={p.onStop}>
              <Icon size={18} d="M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
              Stop this scene
            </button>
            <p className="dm" style={{ fontSize: 14, lineHeight: '21px' }}>
              {p.hint}
            </p>
          </div>
          <h3 className="s" style={{ marginTop: 22, borderTop: '1px solid #24344D', padding: '15px 0 8px', fontSize: 15, lineHeight: '22px' }}>
            Live log
          </h3>
          <ul className="n" aria-live="polite" style={{ fontSize: 14 }}>
            {p.log.map((l, i) => (
              <li key={l.time + l.text + i} className="flex items-center" style={{ gap: 24, height: 34, borderTop: '1px solid #18263B', color: i ? '#C7D3E6' : '#E8EEF7' }}>
                <span className="dm" style={{ width: 64 }}>
                  {l.time}
                </span>
                {l.text}
              </li>
            ))}
            {!p.log.length && <li className="dm">Play a scene to begin.</li>}
          </ul>
        </section>
        <section aria-label="Speed and reset" style={{ borderTop: '1px solid #24344D', padding: '19px 24px 16px 28px' }}>
          <h2 className="j" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
            Speed
          </h2>
          <div role="radiogroup" aria-label="Speed" className="demo-speed">
            {[1, 2, 5, 10].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={p.speed === n} onClick={() => p.onSpeed(n)}>
                {n}x
              </button>
            ))}
          </div>
          <p className="n dm" style={{ marginTop: 10, paddingBottom: 19, borderBottom: '1px solid #24344D', fontSize: 14, lineHeight: '21px' }}>
            {p.speedText}
          </p>
          <h2 className="j" style={{ marginTop: 15, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>
            Start again
          </h2>
          <p className="n dm" style={{ marginTop: 2, fontSize: 14, lineHeight: '21px' }}>
            {p.resetText}
          </p>
          <ul style={{ margin: '11px 0 15px', fontSize: 14 }}>
            {p.resets.map((r) => (
              <li key={r} className="flex items-center gap-3" style={{ height: 29 }}>
                <Icon size={18} width={2.4} color="#3DD68C" d="M4 12.5l5.5 5.5L20 7" />
                {r}
              </li>
            ))}
          </ul>
          <button type="button" className="ob w-full" style={{ height: 46, borderRadius: 12, borderColor: '#8A4A52', fontSize: 15, gap: 8, color: '#FFB3B5' }} onClick={p.onReset}>
            <Icon size={18} d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" />
            Reset the demo
          </button>
        </section>
      </div>
    </div>
  );
}
