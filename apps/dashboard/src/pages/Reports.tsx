import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const metrics = [
  ['Delivery time', '11.4 min', 'Bike · 27.9 min', 'Dispatch replay'],
  ['Cost per delivery', '₹38', 'Bike · ₹52', 'Cost assumptions'],
  ['Peak forecast error', '9.8%', 'Baseline · 16.4%', 'Hourly model'],
  ['Stock-outs per month', '6', 'Refill to 20 · 31', 'Stock policy replay'],
  ['Inside delivery window', '81%', 'Simple · 52%', 'ETA model'],
  ['Demand covered', '87%', 'Within 5 km', 'Four hubs'],
  ['API latency p95', '212 ms', 'Target < 300 ms', 'Load test'],
  ['Telemetry delay p95', '0.6 s', 'Target < 1 s', 'Load test'],
];
function Metrics() {
  const [message, setMessage] = useState('');
  const markdown = [
    '# Pitch metrics · simulated example',
    '| Metric | SkyDrop | Comparison | Source |',
    '|---|---|---|---|',
    ...metrics.map((row) => '| ' + row.join(' | ') + ' |'),
  ].join('\n');
  return (
    <>
      <div className="flex gap-3 items-center justify-end">
        <span role="status">{message}</span>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(markdown);
              setMessage('Copied');
            } catch {
              setMessage('Clipboard unavailable');
            }
          }}
        >
          Copy table
        </button>
        <a
          className="action"
          download="metrics.md"
          href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(markdown)}
        >
          Export metrics.md
        </a>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.slice(0, 4).map(([label, value, comparison], index) => (
          <article key={label}>
            <small>{label}</small>
            <h3>{['11.4 vs 27.9 min', '₹38 vs ₹52', value, '6 vs 31'][index]}</h3>
            <span className="text-d-delivered">
              {['2.4× faster', '27% cheaper by drone', comparison, 'Per month · 4 hubs'][index]}
            </span>
          </article>
        ))}
      </div>
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
        <article>
          <h2>All numbers for the deck</h2>
          <table>
            <thead>
              <tr>
                {['Metric', 'SkyDrop', 'Compared with', 'Source'].map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {metrics.map((row) => (
                <tr key={row[0]}>
                  {row.map((c, index) => (
                    <td
                      key={index}
                      data-field={['Metric', 'SkyDrop', 'Compared with', 'Source'][index]}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </article>
        <article>
          <h2>Assumptions and limits</h2>
          <ul className="list-disc pl-5 space-y-3">
            <li>Illustrative figures for a simulated Ahmedabad network with four hubs.</li>
            <li>Drone costs assume 40 flights a day over three years.</li>
            <li>Bike costs assume ₹22 per km and ₹6 per order.</li>
            <li>Load test example assumes 100 orders per hour and 30 drones.</li>
          </ul>
        </article>
      </div>
    </>
  );
}
const weeks = [
  [112, 131, 182, 170, 118, 126, 124],
  [108, 104, 110, 106, 112, 101, 100],
];
const changes = [
  ['Navrangpura', 'Wed 14 Jan', '182', 'Uttarayan · evening · wind'],
  ['Maninagar', 'Wed 14 Jan', '156', 'Terrace density · holiday'],
  ['Satellite', 'Tue 13 Jan', '131', 'Festival shopping'],
  ['Bopal', 'Sun 18 Jan', '74', 'After festival'],
];
function Reasons() {
  const [day, setDay] = useState(2);
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {weeks.map((week, i) => (
        <article key={i}>
          <h2>
            <b className="float-right text-xl">{week.reduce((a, b) => a + b)} orders</b>
            {i ? 'Normal week · 2–8 Feb' : 'Uttarayan week · 12–18 Jan'}
          </h2>
          <div className="flex gap-2 items-end h-48">
            {week.map((v, j) => (
              <button
                key={j}
                aria-pressed={j === day}
                className="flex-1 !p-0 !border-0"
                onClick={() => setDay(j)}
              >
                {v}
                <span
                  className="block my-2 rounded-t-md"
                  style={{ height: v * 0.78, background: day === j ? '#ff9f1c' : '#394a63' }}
                />
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][j]}
              </button>
            ))}
          </div>
          <p className="mt-4 text-d-muted">
            {i ? 'Typical evening demand · mild weather' : 'Festival shopping · evening · wind'}
          </p>
        </article>
      ))}
      <article>
        <h2>Forecast drivers · Navrangpura</h2>
        <p className="mb-3">
          Selected day · {weeks[0][day]} vs {weeks[1][day]} orders
        </p>
        {['Uttarayan', 'Evening hours', 'Wind', 'School holiday', 'Temperature'].map((label, i) => {
          const value = [38, 14, 9, 6, -4][i];
          return (
            <div key={label} className="grid grid-cols-[140px_1fr_55px] items-center h-8">
              {label}
              <div className="bg-d-rowLine rounded-full">
                <div
                  className="h-2.5 rounded-full"
                  style={{
                    width: Math.abs(value) * 2 + '%',
                    background: value > 0 ? '#ff9f1c' : '#5b9bff',
                  }}
                />
              </div>
              <span className="text-right">
                {value > 0 ? '+' : ''}
                {value}%
              </span>
            </div>
          );
        })}
        <small>Example contributions for Wednesday, 14 January</small>
      </article>
      <article>
        <h2>Biggest changes this month</h2>
        <table>
          <thead>
            <tr>
              <th>Hub</th>
              <th>Day</th>
              <th>Orders</th>
              <th>Top reasons</th>
            </tr>
          </thead>
          <tbody>
            {changes.map((row) => (
              <tr key={row[0]}>
                {row.map((c, index) => (
                  <td key={index} data-field={['Hub', 'Day', 'Orders', 'Top reasons'][index]}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </div>
  );
}
const scenarios = [
  ['Standard order', 'Order packed', 'Drone launched', 'Locker delivery complete'],
  ['Airport detour', 'Restricted area detected', 'Route recalculated', 'Airport bypassed'],
  ['Weather hold', 'Wind above limit', 'Takeoffs paused', 'Drones returned'],
  ['Prescription to cart', 'Prescription received', 'Pharmacist reviewed', 'Cart ready'],
  ['Drones off', 'Flights paused', 'Bike routes planned', 'Orders reassigned'],
  ['Stock-out', 'ORS demand spike', 'Hub alerted', 'Restock requested'],
  ['Lost link', 'Signal lost', 'Drone returned', 'Order reassigned'],
];
function Demo() {
  const [speed, setSpeed] = useState(5),
    [active, setActive] = useState<number | null>(null),
    [step, setStep] = useState(0),
    [log, setLog] = useState<string[]>([]);
  useEffect(() => {
    if (active === null) return;
    const timer = setTimeout(() => {
      setLog((l) => [scenarios[active][step + 1], ...l].slice(0, 8));
      if (step === 2) setActive(null);
      else setStep(step + 1);
    }, 5000 / speed);
    return () => clearTimeout(timer);
  }, [speed, step, active]);
  return (
    <>
      <p className="rounded-xl border border-d-flight text-d-flight bg-d-flightBg p-3">
        Local simulation only. Scenarios update this log and leave live operations unchanged.
      </p>
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-4">
        <article>
          <h2>Scenarios</h2>
          {scenarios.map(([name, desc], i) => (
            <div
              key={name}
              className="flex justify-between items-center border-b border-d-line py-3"
            >
              <div>
                <b>{name}</b>
                <small className="block">{desc}</small>
              </div>
              <button
                disabled={active !== null && active !== i}
                className={active === i ? 'action' : ''}
                onClick={() => {
                  setActive(active === i ? null : i);
                  setStep(0);
                  setLog((l) =>
                    [name + (active === i ? ' stopped' : ' started'), ...l].slice(0, 8),
                  );
                }}
              >
                {active === i ? 'Stop' : '▶ Play'}
              </button>
            </div>
          ))}
        </article>
        <div className="space-y-4">
          <article>
            <h2>Speed</h2>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 5, 10].map((v) => (
                <button
                  key={v}
                  aria-pressed={speed === v}
                  className={speed === v ? 'tab-on' : ''}
                  onClick={() => setSpeed(v)}
                >
                  ×{v}
                </button>
              ))}
            </div>
          </article>
          <article>
            <button
              className="float-right text-d-hold"
              onClick={() => {
                setActive(null);
                setStep(0);
                setSpeed(5);
                setLog([]);
              }}
            >
              Reset demo
            </button>
            <h2>Live log</h2>
            {!log.length && <small>Play a scenario to begin.</small>}
            {log.map((entry, i) => (
              <p key={entry + i} className="fade-in py-2 border-b border-d-line">
                {entry}
              </p>
            ))}
          </article>
        </div>
      </div>
    </>
  );
}
export function Reports() {
  const { pathname } = useLocation();
  const demo = pathname === '/demo',
    metricsPage = pathname === '/metrics';
  return (
    <section className="reports space-y-4 p-5 text-sm">
      <header className="flex items-center gap-3 h-9">
        <h1 className="font-head text-xl font-bold">
          {demo ? 'Demo control' : metricsPage ? 'Pitch metrics' : 'Forecast reasons'}
        </h1>
        <span className="rounded-lg bg-d-raised text-xs text-d-muted px-3 py-1">
          Simulated example
        </span>
      </header>
      {demo ? <Demo /> : metricsPage ? <Metrics /> : <Reasons />}
    </section>
  );
}
