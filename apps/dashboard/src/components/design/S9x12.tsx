// S9x-12 rental board. Sizes and colours are the design's.
import type { CSSProperties, ReactNode } from 'react';
import { Icon, Svg } from './Svg';
import { scenes } from './scenes-s9x12';

const LINE = '1px solid #24344D';
export const ART: Record<string, string> = { bp: scenes.bp, crutches: scenes.crutches, calculator: scenes.calculator, projector: scenes.projector, toolkit: scenes.toolkit, tent2: scenes.tent };
const day = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' }).replace(',', '');
export const addDays = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
export const between = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400_000);

type Look = 'customer' | 'finished' | 'booked' | 'held' | 'cleaning' | 'repair' | 'late' | 'free';
export interface RentalBar { look: Look; from: string; to: string; text?: string; label?: string; onPick?: () => void }
export interface RentalUnit { tag: string; item: string; late?: boolean; bars: RentalBar[] }

const LEGEND: [Look, string][] = [['customer', 'With a customer'], ['finished', 'Finished'], ['booked', 'Booked'], ['held', 'Held 15 min, not paid'], ['cleaning', 'Cleaning']];

export function RentalView(p: {
  headline: string;
  from: string;
  days: number;
  today: string;
  groups: { title: string; units: RentalUnit[] }[];
  status?: ReactNode;
  below?: ReactNode;
  footer?: ReactNode;
  side: ReactNode;
}) {
  const dates = Array.from({ length: p.days }, (_, i) => addDays(p.from, i));
  const pct = (n: number) => `${(n / p.days) * 100}%`;
  const bar = (b: RentalBar): CSSProperties | null => {
    const left = Math.max(0, between(p.from, b.from));
    const right = Math.min(p.days, between(p.from, b.to) + 1);
    return right > left ? { left: `calc(${pct(left)} + 1px)`, width: `calc(${pct(right - left)} - 2px)` } : null;
  };
  const today = between(p.from, p.today) + 0.5;
  return (
    <div className="op rentals">
      <div className="flex min-h-0 min-w-0 flex-col">
        <header className="flex-none" style={{ padding: '16px 24px 0' }}>
          <div className="flex items-center" style={{ height: 28, gap: 15 }}>
            <span style={{ fontSize: 20, fontWeight: 700 }}>Rentals</span>
            <span className="sim">Simulated data</span>
          </div>
          <h1 className="j" style={{ marginTop: 4, minHeight: 36, fontSize: 28, lineHeight: '36px', fontWeight: 600 }}>
            {p.headline}
          </h1>
          <ul className="dm flex flex-wrap" style={{ gap: '4px 14px', marginTop: 8, fontSize: 13, lineHeight: '18px' }}>
            {LEGEND.map(([look, name]) => (
              <li key={look} className="flex items-center" style={{ gap: 8 }}>
                <i className={`rent-bar ${look}`} style={{ position: 'static', width: 26, height: 12, borderRadius: 3 }} />
                {name}
              </li>
            ))}
          </ul>
          {p.status}
        </header>
        <div className="relative flex-none" aria-hidden="true" style={{ height: 74, margin: '0 41px 0 148px' }}>
          {today > 0 && today < p.days && (
            <b className="absolute text-center" style={{ left: `calc(${pct(today)} - 24px)`, top: 14, width: 48, height: 20, borderRadius: 5, background: '#5B9BFF', color: '#0A1320', fontSize: 12, lineHeight: '20px', fontWeight: 700 }}>
              Today
            </b>
          )}
          {dates.map((d, i) => {
            const monday = new Date(d + 'T00:00:00Z').getUTCDay() === 1;
            return (
              <span key={d}>
                {monday && i < p.days - 3 && (
                  <span className="dm absolute whitespace-nowrap" style={{ left: `calc(${pct(i)} + 2px)`, top: 35, fontSize: 12 }}>
                    {day(d, { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                )}
                <span className="absolute text-center" style={{ left: pct(i), width: pct(1), top: 54, fontSize: 12, fontWeight: d === p.today ? 700 : 400, color: d === p.today ? '#E8EEF7' : '#9FB0C7' }}>
                  {Number(d.slice(8))}
                </span>
              </span>
            );
          })}
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          <div className="relative" style={{ minWidth: 760, paddingBottom: 6 }}>
            <div className="absolute inset-y-0" aria-hidden="true" style={{ left: 148, right: 41 }}>
              {dates.map((d, i) => {
                const w = new Date(d + 'T00:00:00Z').getUTCDay();
                return w === 0 || w === 6 ? <i key={d} className="absolute inset-y-0" style={{ left: pct(i), width: pct(1), background: '#0E1829' }} /> : w === 1 ? <i key={d} className="absolute inset-y-0" style={{ left: pct(i), width: 1, background: '#24344D' }} /> : null;
              })}
            </div>
            {p.groups.length > 0 && <i className="absolute inset-y-0" aria-hidden="true" style={{ left: `calc(148px + (100% - 189px) * ${today / p.days})`, width: 2, marginLeft: -1, background: '#5B9BFF', pointerEvents: 'none' }} />}
            {p.groups.map((g, gi) => (
              <section key={g.title} aria-label={g.title} style={{ paddingTop: gi ? 8 : 12 }}>
                <h2 className="dm relative" style={{ marginLeft: 24, height: 28, fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>{g.title}</h2>
                {g.units.map((u) => (
                  <div key={u.tag} className="relative flex items-center" style={{ height: 39, marginLeft: 24, marginRight: 14, borderTop: '1px solid #18263B' }}>
                    <span className="grid flex-none place-items-center overflow-hidden" style={{ width: 32, height: 32, marginTop: -3, borderRadius: 8, background: '#DCE4EE' }}>
                      {ART[u.item] && <Svg xml={ART[u.item]} />}
                    </span>
                    <b className="n" style={{ marginLeft: 10, marginTop: -1, fontSize: 14, fontWeight: 600, color: u.late ? '#FFB3B5' : undefined }}>{u.tag}</b>
                    <div className="absolute inset-y-0" style={{ left: 124, right: 27 }}>
                      {u.bars.map((b, i) => {
                        const at = bar(b);
                        if (!at) return null;
                        const text = b.text && <span>{b.text}</span>;
                        // Drawn above the row, from the booking that could move here.
                        const arrow = b.look === 'free' && <Icon d="M12 1V20M5 14l7 7 7-7" size={18} color="#FF9F1C" width={2.6} />;
                        return b.onPick ? (
                          <button key={i} type="button" className={`rent-bar ${b.look}`} aria-label={b.label} style={at} onClick={b.onPick}>{text}</button>
                        ) : (
                          <div key={i} className={`rent-bar ${b.look}`} title={b.label} style={at}>{arrow}{text}</div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </section>
            ))}
          </div>
          {p.below}
        </div>
        {p.footer && <div className="rent-footer">{p.footer}</div>}
      </div>
      <aside aria-label="Damage to decide" className="min-h-0 overflow-auto" style={{ padding: '18px 18px 16px', background: '#111C2E' }}>
        {p.side}
      </aside>
    </div>
  );
}

export function DamageView(p: {
  title: string;
  line: string;
  photos: { caption: string; note?: string; picture: ReactNode }[];
  keepLabel: string;
  keep: string;
  /** Rent, what we keep, what goes back: in paise. */
  split: [number, number, number];
  rows: { label: string; value: string; look?: 'dim' | 'good' }[];
  children: ReactNode;
}) {
  return (
    <article>
      <h2 className="j" style={{ margin: '0 2px', minHeight: 58, fontSize: 22, lineHeight: '29px', fontWeight: 600 }}>{p.title}</h2>
      <p className="dm n" style={{ margin: '4px 2px 0', fontSize: 14, lineHeight: '20px' }}>{p.line}</p>
      <div className="grid grid-cols-2" style={{ gap: 6, marginTop: 14 }}>
        {p.photos.map((x) => (
          <figure key={x.caption} className="n" style={{ fontSize: 13, lineHeight: '19px' }}>
            <div className="dm grid place-items-center overflow-hidden" style={{ height: 150, marginBottom: 6, borderRadius: 8, background: '#18263B' }}>{x.picture}</div>
            <figcaption style={{ minHeight: 38 }}>
              <b style={{ fontWeight: 600 }}>{x.caption}</b>
              {x.note && <span className="dm block">{x.note}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <div style={{ marginTop: 16, paddingTop: 13, borderTop: LINE }}>
        <p className="dm" style={{ fontSize: 14, lineHeight: '20px' }}>{p.keepLabel}</p>
        <p className="j n" style={{ fontSize: 52, lineHeight: '60px', fontWeight: 600, letterSpacing: '-.03em' }}>{p.keep}</p>
        <div className="flex" aria-hidden="true" style={{ gap: 2, height: 6, margin: '15px 0 17px' }}>
          {p.split.map((n, i) => n > 0 && <i key={i} style={{ flex: n, borderRadius: 3, background: ['#9FB0C7', '#E8EEF7', '#3DD68C'][i] }} />)}
        </div>
        <dl className="n" style={{ fontSize: 14 }}>
          {p.rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between" style={{ height: 32, color: r.look === 'dim' ? '#9FB0C7' : r.look === 'good' ? '#3DD68C' : undefined }}>
              <dt>{r.label}</dt>
              <dd style={{ fontWeight: 600 }}>{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div style={{ marginTop: 14, paddingTop: 13, borderTop: LINE }}>{p.children}</div>
    </article>
  );
}

export function Decided({ who, text, until, note, children }: { who: string; text: string; until?: ReactNode; note?: string; children?: ReactNode }) {
  return (
    <>
      <h3 className="j" style={{ fontSize: 17, lineHeight: '26px', fontWeight: 600 }}>{who} decided this</h3>
      <p className="dm" style={{ marginTop: 2, minHeight: 40, fontSize: 14, lineHeight: '20px' }}>{text}</p>
      {until && <p className="n" style={{ marginTop: 20, fontSize: 17, lineHeight: '24px', fontWeight: 600 }}>Customer can reply until<br />{until}</p>}
      {note && <p className="dm" style={{ marginTop: 6, fontSize: 14, lineHeight: '20px' }}>{note}</p>}
      {children}
    </>
  );
}
