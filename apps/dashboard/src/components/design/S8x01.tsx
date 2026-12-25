// S8x-01 drone vs bike. Sizes and colours are the design's.
import { type FormEvent, type ReactNode, useState } from 'react';
import { useReducedMotion } from '../../motion';
import { scenes } from './scenes-s8x01';
import { Icon } from './Svg';

// The kit draws the drone and the rider inside the chart; the chart here follows the data.
const [DRONE, RIDER] = (scenes.race.match(/<g transform[\s\S]*?<\/g>/g) ?? []).map((g) => g.replace(/^<g[^>]*>/, '').replace(/<\/g>$/, ''));
const BENDS: [number, number][] = [[0.1185, 187], [0.226, 204], [0.3481, 221], [0.4518, 204], [0.5814, 187], [0.6814, 204], [0.8259, 221], [0.9333, 204]];

/** Both trips on one clock. */
export function Race({ drone, bike }: { drone: number; bike: number }) {
  const still = useReducedMotion();
  const [run, setRun] = useState(0);
  const last = Math.max(5, Math.ceil(Math.max(drone, bike) / 5) * 5);
  const step = last > 60 ? 20 : last > 30 ? 10 : 5;
  const X = (min: number) => 24 + (min * 1308) / last;
  const [a, b] = [X(drone), X(bike)];
  const end = Math.max(40, b - 104.6);
  const road = BENDS.reduce((d, [part, y]) => `${d}H${24 + (end - 24) * part}V${y}`, 'M24 204') + `H${end}`;
  const middle = Math.max(200, Math.min(1168, (a + b) / 2));
  const wide = Math.abs(b - a) > 270;
  const sooner = `${Math.abs(bike - drone).toFixed(1)} min ${drone <= bike ? 'sooner' : 'later'}`;
  return (
    <div className="relative">
      <svg key={run} viewBox="0 0 1368 276" className={still ? undefined : 'race'} role="img" aria-label={`Average delivery: drone ${drone.toFixed(1)} minutes, bike ${bike.toFixed(1)} minutes. The drone is ${sooner}.`} style={{ display: 'block', width: '100%' }}>
        {Array.from({ length: Math.floor(last / step) + 1 }, (_, i) => i * step).map((min) => (
          <g key={min}>
            <path d={`M${X(min)} 30V246`} stroke="#18263B" />
            <text x={X(min)} y="266" fontSize="12" fill="#9FB0C7" textAnchor={min === 0 ? 'start' : min === last ? 'end' : 'middle'}>
              {min === 0 ? 'Order leaves' : `${min} min`}
            </text>
          </g>
        ))}
        <path className="race-drone" pathLength={still ? undefined : 1} d={`M24 112H${Math.max(26, a - 20)}`} stroke="#A99DFF" strokeWidth="5" strokeLinecap="round" />
        <path className="race-bike" pathLength={still ? undefined : 1} d={road} fill="none" stroke="#FFC53D" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
        <g className="race-drone-ride">
          <g transform={`translate(${a - 50} 73) scale(.62)`} dangerouslySetInnerHTML={{ __html: DRONE }} />
        </g>
        <g className="race-bike-ride">
          <g transform={`translate(${b - 120} 132) scale(.54)`} dangerouslySetInnerHTML={{ __html: RIDER }} />
        </g>
        <g className="race-gap">
          {wide && (
            <>
              <path d={`M${a} 78V48H${b}V142`} fill="none" stroke="#E8EEF7" strokeWidth="2" strokeLinejoin="round" />
              <rect x={middle - 124} y="26" width="248" height="44" fill="#0A1320" />
            </>
          )}
          <text x={middle} y={wide ? 59 : 50} textAnchor="middle" className="j" fontSize="32" fontWeight="700" style={{ letterSpacing: '-.6px' }} fill="#fff">
            {sooner}
          </text>
        </g>
        <text x="24" y="92" fontSize="15" fontWeight="600" fill="#E8EEF7">Drone, {drone.toFixed(1)} min</text>
        <text x="24" y="176" fontSize="15" fontWeight="600" fill="#E8EEF7">Bike, {bike.toFixed(1)} min</text>
      </svg>
      {!still && (
        <button type="button" className="dm absolute flex items-center gap-2" style={{ right: 24, top: -20, height: 32 }} onClick={() => setRun(run + 1)}>
          <Icon d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500" size={16} color="#9FB0C7" />
          Replay
        </button>
      )}
    </div>
  );
}

export interface Pair {
  title: string;
  drone: number;
  bike: number;
  format: (n: number) => string;
}
const PairBars = ({ title, drone, bike, format }: Pair) => {
  const top = Math.max(drone, bike) || 1;
  return (
    <section style={{ position: 'relative', width: '50%' }}>
      <h3 style={{ fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>{title}</h3>
      {([['Drone', drone, '#A99DFF'], ['Bike', bike, '#FFC53D']] as const).map(([name, value, colour]) => (
        <div key={name} className="n flex items-center gap-3" style={{ height: 24, fontSize: 14 }}>
          <span className="dm" style={{ width: 44 }}>{name}</span>
          <span style={{ width: (305 * value) / top, height: 8, borderRadius: '0 4px 4px 0', background: colour }} />
          <b>{format(value)}</b>
        </div>
      ))}
      <p className="dm absolute" style={{ left: 470, top: 32, width: 170 }}>
        {drone === bike ? 'No difference' : `${format(Math.abs(bike - drone))} ${drone < bike ? 'less' : 'more'} by drone`}
      </p>
    </section>
  );
};

export interface AssumedValue<K extends string = string> {
  key: K;
  label: string;
  value: number;
  before?: string;
  after?: string;
}

export function Assumed<K extends string>({ values, version, canEdit, saving, error, onSave, children }: { values: AssumedValue<K>[]; version: number; canEdit: boolean; saving?: boolean; error?: string; onSave: (changed: Partial<Record<K, number>>) => void; children?: ReactNode }) {
  const [draft, setDraft] = useState<Partial<Record<K, string>>>({});
  const changed = Object.keys(draft).length > 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, Number(v)])) as Partial<Record<K, number>>);
  };
  return (
    <form onSubmit={submit}>
      <div className="flex items-center justify-between" style={{ height: 36 }}>
        <h2 className="j" style={{ fontSize: 20, fontWeight: 600 }}>
          What we assumed
        </h2>
        {changed ? (
          <span className="flex gap-3">
            <button type="button" className="lk" onClick={() => setDraft({})}>
              Undo
            </button>
            <button className="mb" style={{ height: 36, padding: '0 14px' }} disabled={saving}>
              {saving ? 'Recalculating…' : 'Recalculate'}
            </button>
          </span>
        ) : (
          <span className="dm" style={{ fontSize: 12 }}>
            Version {version}, {canEdit ? 'tap a value to change it' : 'only an admin can change these'}
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="bad" style={{ marginTop: 4 }}>
          {error}
        </p>
      )}
      <ul className="assumed">
        {values.map(({ key, label, value, before, after }) => {
          const text = draft[key] ?? (before && !Number.isInteger(value) ? value.toFixed(2) : String(value));
          return (
            <li key={key}>
              <label>
                {label}
                <span className="n">
                  {before}
                  <input
                    type="number"
                    min={key === 'drones_per_operator' ? 1 : 0}
                    step={key === 'drones_per_operator' ? 1 : 'any'}
                    required
                    aria-label={label}
                    readOnly={!canEdit}
                    value={text}
                    style={{ width: `${Math.max(1, text.length - (text.includes('.') ? 0.6 : 0))}ch` }}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                  />
                  {after && ` ${after}`}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="dm" style={{ borderTop: '1px solid #24344D', paddingTop: 14, lineHeight: '20px' }}>
        {children}
      </div>
    </form>
  );
}

export function VersusView(p: {
  tools: ReactNode;
  headline: string;
  text?: ReactNode;
  race?: { drone: number; bike: number };
  pairs?: Pair[];
  map?: ReactNode;
  trip?: ReactNode;
  /** Another trip to compare, under the map. */
  picker?: ReactNode;
  assumed?: ReactNode;
}) {
  return (
    <div className="op versus">
      <header style={{ padding: '14px 24px 0' }}>
        <div className="flex items-center" style={{ height: 36 }}>
          <p className="j" style={{ marginRight: 23, fontSize: 20, lineHeight: '28px', fontWeight: 700 }}>
            Drone vs bike
          </p>
          <span className="sim">Simulated data</span>
          <div className="ml-auto flex items-center" style={{ gap: 20 }}>{p.tools}</div>
        </div>
        <h1 className="j" style={{ marginTop: 14, maxWidth: 1100, fontSize: 40, lineHeight: '48px', fontWeight: 600 }}>
          {p.headline}
        </h1>
        <div className="dm" style={{ marginTop: 4, minHeight: 20, fontSize: 15, lineHeight: '22px' }}>{p.text}</div>
      </header>
      {p.race && (
        <div style={{ marginTop: -2 }}>
          <Race {...p.race} />
        </div>
      )}
      {p.pairs && (
        <div className="flex" style={{ height: 124, padding: '16px 0 0 24px', gap: 16 }}>
          {p.pairs.map((pair) => (
            <PairBars key={pair.title} {...pair} />
          ))}
        </div>
      )}
      <div className="versus-low">
        <div className="relative overflow-hidden" style={{ minHeight: 364 }}>
          {p.map}
          {p.trip && <div className="versus-trip">{p.trip}</div>}
          {p.picker && <div className="versus-trip" style={{ top: 'auto', bottom: 0, right: 0 }}>{p.picker}</div>}
        </div>
        <section aria-label="Assumptions" style={{ padding: '0 24px 20px 32px' }}>{p.assumed}</section>
      </div>
    </div>
  );
}
