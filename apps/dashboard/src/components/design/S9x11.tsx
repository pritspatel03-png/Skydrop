// S9x-11 SOS board. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Icon, Svg } from './Svg';
import { scenes } from './scenes-s9x11';

const LINE = '1px solid #24344D';
const AMBER = '#FFC24D';

export interface SosRequest {
  id: string;
  title: string;
  line: string;
  owner: string;
  time: string;
  /** Past the time a supervisor must act. */
  late: boolean;
  note?: string;
  call?: { label: string; onCall: () => void };
}
export interface SosStep {
  what: string;
  detail?: string;
  time: string;
}
export interface SosReserve {
  id: string;
  hub: string;
  warning?: string;
  drone: string;
  rider: string;
  kits: number[];
}

const Kits = ({ n }: { n: number }) => (
  <span className="n flex items-center" style={{ gap: 4, fontWeight: 600, color: n ? undefined : AMBER }}>
    {n ? Array.from({ length: Math.min(n, 3) }, (_, i) => <i key={i} style={{ width: 9, height: 16, borderRadius: 2, background: '#E8EEF7' }} />) : <i style={{ width: 10, height: 16, borderRadius: 3, border: `2px dashed ${AMBER}` }} />}
    <span style={{ marginLeft: 2 }}>{n}</span>
  </span>
);

export function SosView(p: {
  demo: boolean;
  title: string;
  extra?: ReactNode;
  status?: ReactNode;
  requests: SosRequest[];
  selected?: string;
  onSelect: (id: string) => void;
  closed: { id: string; title: string; result: string }[];
  map: ReactNode;
  kits: string[];
  reserve: SosReserve[];
  side?: {
    title: string;
    hub: string;
    callOwner?: ReactNode;
    since: string;
    sinceText: string;
    steps: SosStep[];
    next: string;
    actions: ReactNode;
    drone?: { name: string; text: string; note: string; onCommand: (c: 'pause' | 'return_to_hub' | 'emergency_land') => void };
    dialog?: ReactNode;
  };
}) {
  const s = p.side;
  return (
    <div className="op flex h-full flex-col" style={{ background: '#0A1320' }}>
      {p.demo && (
        <p role="note" className="flex-none text-center" style={{ height: 36, background: '#E8EEF7', color: '#0E1B2C', fontSize: 15, lineHeight: '36px', fontWeight: 600 }}>
          Demonstration. No help will be sent.
        </p>
      )}
      <div className="sos">
        <section aria-label="Open requests" className="min-h-0 overflow-auto" style={{ paddingBottom: 12 }}>
          <h1 className="j" style={{ padding: '18px 12px 0 24px', fontSize: 26, lineHeight: '32px', fontWeight: 600 }}>
            {p.title}
          </h1>
          <div className="flex items-center justify-between" style={{ height: 22, margin: '1px 24px 19px' }}>
            <span className="sim">Simulated data</span>
            {p.extra}
          </div>
          {p.status}
          <ul>
            {p.requests.map((r) => {
              const on = r.id === p.selected;
              return (
                <li key={r.id} className="relative" style={{ background: on ? '#24344D' : undefined, boxShadow: on ? 'inset 4px 0 #E8EEF7' : undefined }}>
                  <button type="button" aria-pressed={on} className="block w-full text-left" style={{ minHeight: 100, padding: '14px 22px 8px 24px' }} onClick={() => p.onSelect(r.id)}>
                    <b className="block" style={{ fontSize: 17, lineHeight: '24px', fontWeight: 700 }}>
                      {r.title}
                    </b>
                    <span className="n block" style={{ marginTop: 2, fontSize: 13, lineHeight: '19px', color: on ? '#C7D3E6' : '#9FB0C7' }}>
                      {r.line}
                    </span>
                    <span className="flex items-start justify-between" style={{ marginTop: 5, fontSize: 14, lineHeight: '20px' }}>
                      {r.owner}
                      <b className="j n whitespace-nowrap" style={{ marginTop: -8, fontSize: 24, lineHeight: '30px', fontWeight: 700, color: r.late ? AMBER : undefined }}>
                        {r.time}
                      </b>
                    </span>
                  </button>
                  {(r.note || r.call) && (
                    <div style={{ margin: '-8px 24px 0', paddingBottom: 18, fontSize: 14, lineHeight: '20px' }}>
                      {r.note && <p>{r.note}</p>}
                      {r.call && (
                        <button type="button" className="mb w-full" style={{ height: 44, marginTop: 14 }} onClick={r.call.onCall}>
                          {r.call.label}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="dm" style={{ margin: '12px 22px 20px 24px', fontSize: 13, lineHeight: '19px' }}>
            The times are since the last progress. After 1 min 30 s a supervisor must act.
          </p>
          <h2 style={{ margin: '0 24px 8px', fontSize: 15, lineHeight: '22px', fontWeight: 600 }}>Closed today</h2>
          <ul style={{ margin: '0 24px', fontSize: 14, lineHeight: '20px' }}>
            {p.closed.map((c) => (
              <li key={c.id} style={{ borderTop: LINE, padding: '10px 0' }}>
                <span className="flex justify-between">
                  <b style={{ fontWeight: 600 }}>{c.title}</b>
                  <span className="dm n">{c.id}</span>
                </span>
                <span className="dm">{c.result}</span>
              </li>
            ))}
            {!p.closed.length && <li className="dm">Nothing closed yet.</li>}
          </ul>
          <p className="dm" style={{ margin: '7px 22px 0 24px', fontSize: 13, lineHeight: '19px' }}>
            Places and phone numbers are deleted after 30 days.
          </p>
        </section>

        <div className="flex min-h-0 min-w-0 flex-col">
          <div className="relative min-h-0 flex-1 overflow-hidden" style={{ minHeight: 320, background: '#0C1626' }}>
            {p.map}
            <span className="dm absolute" style={{ left: 24, top: 16, fontSize: 13 }}>Approximate map</span>
          </div>
          <section aria-label="Reserve" className="flex-none overflow-auto" style={{ height: 230, paddingTop: 11, borderTop: LINE }}>
            <h2 className="j" style={{ marginLeft: 24, fontSize: 17, lineHeight: '26px', fontWeight: 600 }}>
              What each hub has left for SOS
            </h2>
            <table className="sos-table">
              <thead className="dm">
                <tr>
                  <th>
                    <span className="sr-only">Hub</span>
                  </th>
                  <th>Drone</th>
                  <th>Rider</th>
                  {p.kits.map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {p.reserve.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      {r.hub}
                      {r.warning && (
                        <span className="block whitespace-nowrap" style={{ marginTop: -1, fontSize: 12, lineHeight: '18px', color: AMBER }}>
                          {r.warning}
                        </span>
                      )}
                    </th>
                    <td>{r.drone}</td>
                    <td>{r.rider}</td>
                    {r.kits.map((n, i) => (
                      <td key={p.kits[i]}>
                        <Kits n={n} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <section aria-label="Selected request" className="relative min-h-0 overflow-auto" style={{ padding: '20px 24px 16px', background: '#111C2E' }}>
          {s && (
            <>
              <div className="flex" style={{ gap: 16 }}>
                <Svg xml={scenes.owner} className="flex-none overflow-hidden" style={{ width: 64, height: 64, borderRadius: 32, background: '#DCE8FB' }} />
                <div className="min-w-0 flex-1">
                  <h2 className="j" style={{ fontSize: 22, lineHeight: '30px', fontWeight: 600 }}>
                    {s.title}
                  </h2>
                  <div className="flex justify-between" style={{ marginTop: 2, fontSize: 14, lineHeight: '20px' }}>
                    <span className="dm">{s.hub}</span>
                    {s.callOwner}
                  </div>
                </div>
              </div>
              <p className="j n" style={{ marginTop: 20, fontSize: 52, lineHeight: '60px', fontWeight: 600, letterSpacing: '-.03em' }}>
                {s.since}
              </p>
              <p className="dm" style={{ marginRight: -8, fontSize: 14, lineHeight: '20px' }}>
                {s.sinceText}
              </p>
              <ol className="sos-steps">
                {s.steps.map((e, i) => (
                  <li key={i}>
                    <span className="flex justify-between" style={{ fontSize: 15, lineHeight: '20px', fontWeight: 600 }}>
                      {e.what}
                      <span className="dm n" style={{ fontSize: 13, fontWeight: 400 }}>{e.time}</span>
                    </span>
                    {e.detail && <span className="dm block" style={{ fontSize: 13, lineHeight: '19px' }}>{e.detail}</span>}
                  </li>
                ))}
              </ol>
              <p className="dm" style={{ margin: '-10px 0 0 32px', fontSize: 15, lineHeight: '20px' }}>{s.next}</p>
              <div className="sos-actions">{s.actions}</div>
              {s.drone && (
                <div style={{ marginTop: 24, paddingTop: 15, borderTop: LINE }}>
                  <h3 className="j" style={{ fontSize: 17, lineHeight: '26px', fontWeight: 600 }}>
                    {s.drone.name} flies itself
                  </h3>
                  <p className="dm" style={{ marginTop: 2, minHeight: 40, fontSize: 14, lineHeight: '20px' }}>
                    {s.drone.text}
                  </p>
                  <div className="grid grid-cols-3" style={{ gap: 3, marginTop: 16 }}>
                    {(
                      [
                        ['Pause', 'pause', 'M8 5v14M16 5v14'],
                        ['Return', 'return_to_hub', 'M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3'],
                        ['Land', 'emergency_land', 'M12 3v11M7 10l5 5 5-5M4 20h16'],
                      ] as const
                    ).map(([label, command, d]) => (
                      <button
                        key={command}
                        type="button"
                        className="flex flex-col items-center justify-center"
                        style={{ gap: 4, height: 68, border: '1px solid #5C7294', borderRadius: 12, fontSize: 14, fontWeight: 600 }}
                        onClick={() => s.drone!.onCommand(command)}
                      >
                        <Icon d={d} />
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="dm" style={{ marginTop: 16, fontSize: 14, lineHeight: '20px' }}>
                    {s.drone.note}
                  </p>
                </div>
              )}
              {s.dialog}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
