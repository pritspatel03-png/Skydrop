// S8-FE-02 · S8x-02: hub planner.
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { cellToBoundary } from 'h3-js';
import { api } from '../../lib/auth';
import { useReducedMotion } from '../../motion';
import { CountUp } from '../../motion/CountUp';
import { PageHeader, Status, panel, field, projector } from './ui';

export interface PlanInput { k: number; range_km: number; exclude_yellow: boolean; keep_existing_hubs: boolean }
export interface PlanHub { rank: number; center: { lat: number; lng: number }; existing_hub_id: string | null; area_name: string }
export interface Plan {
  hubs: PlanHub[];
  existing_hubs: { id: string; name: string; lat: number; lng: number }[];
  cells: { h3: string; orders_per_day: number }[];
  zones: { zone_type: string; geometry: { type: string; coordinates: unknown } }[];
  coverage_pct: number;
  avg_flight_min: number;
  current: { coverage_pct: number; avg_flight_min: number };
  uncovered_top_cells: { h3: string; orders_per_day: number; area_name?: string }[];
  solve_time_ms: number;
}

const W = 846, H = 708;
const letter = (i: number) => String.fromCharCode(65 + i);
const hexPath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${i ? 'L' : 'M'}${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  }).join('') + 'Z';

function outlines(geometry: Plan['zones'][number]['geometry']): [number, number][][] {
  const c = geometry.coordinates as [number, number][][] | [number, number][][][];
  return geometry.type === 'MultiPolygon' ? (c as [number, number][][][]).map((p) => p[0]) : [(c as [number, number][][])[0]];
}

function PlannerMap({ plan, rangeKm }: { plan: Plan; rangeKm: number }) {
  const reduce = useReducedMotion();
  const rings = plan.cells.map((c) => cellToBoundary(c.h3, true) as [number, number][]);
  const reach = rangeKm / 111.32; // degrees of latitude, so whole circles stay in view
  const frame: [number, number][] = [
    ...rings.flat(),
    ...plan.hubs.flatMap(({ center: c }) => [[c.lng, c.lat - reach], [c.lng, c.lat + reach]] as [number, number][]),
  ];
  const { xy, pxPerKm } = projector(frame, W, H, 12);
  const path = (ring: [number, number][]) => ring.map((p, i) => `${i ? 'L' : 'M'}${xy(p).join(' ')}`).join('') + 'Z';
  const top = Math.max(...plan.cells.map((c) => c.orders_per_day), 1);
  const suggested = plan.hubs.filter((h) => !h.existing_hub_id);
  const radius = rangeKm * pxPerKm;
  return (
    <svg data-testid="map" viewBox={`0 0 ${W} ${H}`} className="h-full w-full bg-d-bg" role="img"
      aria-label={`Demand map with ${plan.existing_hubs.length} current and ${suggested.length} suggested hubs`}>
      {plan.cells.map((c, i) => (
        <motion.path key={c.h3} d={path(rings[i])} className="fill-d-marigold stroke-d-bg" strokeWidth="2"
          initial={reduce ? false : { fillOpacity: 0 }}
          animate={{ fillOpacity: 0.1 + 0.5 * (c.orders_per_day / top) }}
          transition={{ duration: 0.4, delay: reduce ? 0 : 0.3 * (c.orders_per_day / top) }} />
      ))}
      {plan.zones.filter((z) => z.zone_type === 'red').flatMap((z, i) => outlines(z.geometry).map((ring, j) => (
        <path key={`${i}-${j}`} d={path(ring)} className="fill-d-hold stroke-d-hold" fillOpacity="0.18" strokeWidth="2" />
      )))}
      {plan.existing_hubs.map((h) => {
        const [x, y] = xy([h.lng, h.lat]);
        return (
          <g key={h.id}>
            <circle cx={x} cy={y} r={radius} fill="none" className="stroke-d-muted" strokeWidth="2" />
            <path d={hexPath(x, y, 15)} className="fill-d-text" />
            <text x={x} y={y + 30} textAnchor="middle" className="fill-d-text text-[13px] font-bold">{h.name}</text>
          </g>
        );
      })}
      {suggested.map((h, i) => {
        const [x, y] = xy([h.center.lng, h.center.lat]);
        return (
          <motion.g key={`${h.center.lat},${h.center.lng}`}
            initial={reduce ? false : { y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
            <motion.circle cx={x} cy={y} fill="none" className="stroke-d-link" strokeWidth="2" strokeDasharray="9 7"
              initial={reduce ? false : { r: 0 }} animate={{ r: radius }} transition={{ duration: 0.5 }} />
            <path d={hexPath(x, y, 15)} fill="none" className="stroke-d-link" strokeWidth="3" strokeDasharray="5 3" />
            <text x={x} y={y + 30} textAnchor="middle" className="fill-d-text text-[13px] font-bold">Suggested {letter(i)}</text>
          </motion.g>
        );
      })}
    </svg>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)}
      className="flex min-h-10 w-full items-center justify-between text-sm">
      {label}
      <span className={`flex h-6 w-10 items-center rounded-full p-0.5 ${on ? 'justify-end bg-d-link' : 'justify-start bg-d-line'}`}>
        <span className="h-5 w-5 rounded-full bg-d-text" />
      </span>
    </button>
  );
}

export interface HubPlannerViewProps {
  input: PlanInput;
  onInput: (i: PlanInput) => void;
  onRun: () => void;
  running?: boolean;
  plan?: Plan;
  error?: unknown;
}

export function HubPlannerView({ input, onInput, onRun, running, plan, error }: HubPlannerViewProps) {
  const reduce = useReducedMotion();
  const set = (patch: Partial<PlanInput>) => onInput({ ...input, ...patch });
  const small = 'mb-1 block text-xs font-semibold text-d-muted';
  const rows: [string, number, number, string][] = plan ? [
    ['Demand covered', plan.current.coverage_pct, plan.coverage_pct, '%'],
    ['Avg flight', plan.current.avg_flight_min, plan.avg_flight_min, ' min'],
    ['Hubs', plan.existing_hubs.length, plan.hubs.length, ''],
  ] : [];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-d-line px-5 py-3">
        <PageHeader title="Hub planner" note={<p className="text-[13px] text-d-muted">Maximal coverage (OR-Tools) · suggestions never inside red zones</p>} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="min-h-72 flex-1">
          {plan ? <PlannerMap plan={plan} rangeKm={input.range_km} /> : (
            <div className="flex h-full items-center justify-center p-6 text-center text-d-muted">
              {running ? 'Solving…' : 'Choose how many hubs, then select Run to see where they should go.'}
            </div>
          )}
        </div>
        <aside className="flex w-full flex-col gap-3 overflow-auto border-d-line p-3.5 lg:w-[302px] lg:border-l">
          <form className={`${panel} flex flex-col gap-2 p-3.5`} onSubmit={(e) => { e.preventDefault(); onRun(); }}>
            <h2 className="font-head text-base font-bold">Plan</h2>
            <label className="text-[13px]">Number of hubs: <strong className="block text-base">{input.k}</strong>
              <input type="range" min="1" max="8" value={input.k} onChange={(e) => set({ k: Number(e.target.value) })}
                className="w-full accent-d-link" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label><span className={small}>Range</span>
                <select className={field} value={input.range_km} onChange={(e) => set({ range_km: Number(e.target.value) })}>
                  {[2, 3, 4, 5, 6, 8, 10].map((r) => <option key={r} value={r}>{r} km</option>)}
                </select>
              </label>
              <div><span className={small}>Demand</span><p className={`${field} flex items-center`}>Recent orders</p></div>
            </div>
            <Toggle label="Keep existing hubs" on={input.keep_existing_hubs} onChange={(v) => set({ keep_existing_hubs: v })} />
            <Toggle label="Avoid yellow zones" on={input.exclude_yellow} onChange={(v) => set({ exclude_yellow: v })} />
            <button type="submit" disabled={running} className="h-11 rounded-full bg-d-marigold text-[13px] font-bold text-ink">
              {running ? (
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="h-3.5 w-3.5 rounded-full border-2 border-ink border-t-transparent motion-safe:animate-spin" />
                  Solving…
                </span>
              ) : plan ? `Run · solved in ${(plan.solve_time_ms / 1000).toFixed(1)} s` : 'Run'}
            </button>
          </form>
          <Status error={error} />
          {plan && (
            <>
              <section className={`${panel} p-3.5`}>
                <table className="w-full text-[13px]">
                  <thead><tr className="text-d-muted"><th /><th className="text-right">Today</th><th className="text-right">Plan</th></tr></thead>
                  <tbody>
                    {rows.map(([name, now, next, unit]) => (
                      <tr key={name} className="border-b border-d-rowLine">
                        <td className="py-2 text-d-muted">{name}</td>
                        <td className="text-right">{now}{unit}</td>
                        <td className="text-right font-bold text-d-delivered">
                          <CountUp key={next} to={next} startAt={reduce ? next : now}
                            format={(n) => `${Number.isInteger(next) ? Math.round(n) : n.toFixed(1)}${unit}`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <section className={`${panel} p-3.5`}>
                <h2 className="mb-1 font-head text-base font-bold">Still uncovered</h2>
                {plan.uncovered_top_cells.length === 0 && <p className="text-[13px] text-d-muted">All demand is within range.</p>}
                <ul>
                  {plan.uncovered_top_cells.map((c) => (
                    <motion.li layout={!reduce} key={c.h3} className="flex justify-between py-1 text-[13px]">
                      <span>{c.area_name ?? `Cell ${c.h3.slice(0, 7)}`}</span>
                      <span className="text-d-muted">{c.orders_per_day} orders/day</span>
                    </motion.li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

export function HubPlanner() {
  const [input, setInput] = useState<PlanInput>({ k: 4, range_km: 5, exclude_yellow: true, keep_existing_hubs: true });
  const run = useMutation({
    mutationFn: (body: PlanInput) => api.request<Plan>('/api/v1/insights/hub-plan', { method: 'POST', body }).then((p) => ({ ...p, range: body.range_km })),
  });
  return (
    <HubPlannerView
      // Circles keep the range the plan was solved with until Run is pressed again.
      input={input} onInput={setInput} onRun={() => run.mutate(input)} running={run.isPending}
      plan={run.data} error={run.error}
    />
  );
}
