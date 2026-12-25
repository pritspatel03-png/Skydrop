// IDx-01..03, infrastructure dashboard. Design gallery only: no infrastructure app or API exists yet,
// so every value here is the design's example. Positions and colours are the design's.
import type { CSSProperties, ReactNode } from 'react';
import { Icon, Svg } from './Svg';
import { scenes as overview } from './scenes-idx01';
import { scenes as deploys } from './scenes-idx02';
import { scenes as service } from './scenes-idx03';

const LINE = '1px solid #24344D';
const OUT = 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6';
const OK = 'M5 12.5l4.5 4.5L19 7.5';
const at = (left: number, top: number, width?: number): CSSProperties => ({ position: 'absolute', left, top, width });
const text = (size: number, line: number, weight = 400): CSSProperties => ({ fontSize: size, lineHeight: `${line}px`, fontWeight: weight });

const NAV: [string, string][] = [
  ['Overview', 'M4 5h16v5H4zM4 14h16v5H4zM7.5 7.5h.01M7.5 16.5h.01'],
  ['Deployments', 'M12 3v12M7 8l5-5 5 5M4 17v3h16v-3'],
  ['Services', 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9'],
  ['Mobile builds', 'M7 3h10v18H7zM11 18h2'],
  ['Incidents', 'M12 4l9 16H3zM12 10v4.5M12 17.5v.01'],
  ['Connections', 'M9 7H7a5 5 0 0 0 0 10h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8'],
];

function Frame({ page, side, sideName, children }: { page: string; side: ReactNode; sideName: string; children: ReactNode }) {
  return (
    <div className="op relative overflow-hidden" style={{ width: 1440, height: 900, background: '#0A1320' }}>
      <nav aria-label="Infrastructure" className="absolute inset-y-0 left-0" style={{ width: 200, background: '#111C2E' }}>
        <div className="flex items-center" style={{ ...at(20, 18), gap: 10 }}>
          <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 8, background: '#E8EEF7' }}>
            <Svg xml={overview.mark} />
          </span>
          <b className="j" style={{ fontSize: 17, fontWeight: 700 }}>Infrastructure</b>
        </div>
        <ul style={at(12, 72, 176)}>
          {NAV.map(([name, d]) => (
            <li key={name}>
              <a href="#" aria-current={name === page ? 'page' : undefined} className="flex items-center" style={{ gap: 12, height: 44, padding: '0 12px', borderRadius: 10, fontSize: 14, ...(name === page ? { background: '#24344D', fontWeight: 600 } : { color: '#9FB0C7' }) }}>
                <Icon d={d} size={22} width={1.8} />
                {name}
              </a>
            </li>
          ))}
        </ul>
        <div className="absolute" style={{ left: 24, bottom: 24, fontSize: 13 }}>
          <p className="dm">Environment</p>
          <button type="button" className="flex items-center" style={{ gap: 6, height: 32, fontWeight: 600 }}>Staging <Icon d="M6 9l6 6 6-6" size={16} /></button>
          <a href="#" className="lk flex items-center" style={{ gap: 6, height: 32 }}>Go to operations <Icon d={OUT} size={14} /></a>
        </div>
      </nav>
      <main className="absolute inset-y-0" style={{ left: 200, width: 940 }}>{children}</main>
      <aside aria-label={sideName} className="absolute inset-y-0 right-0" style={{ width: 300, background: '#111C2E' }}>{side}</aside>
    </div>
  );
}

const Example = () => (
  <span className="inline-block" style={{ border: '1.5px solid #C7D3E6', borderRadius: 4, padding: '0 6px', color: '#C7D3E6', ...text(12, 17, 600), transform: 'rotate(-3deg)' }}>Example</span>
);
const Fact = ({ name, value, height, size, color }: { name: string; value: string; height: number; size: number; color?: string }) => (
  <div className="flex items-center justify-between" style={{ height, borderTop: LINE, fontSize: size }}>
    <dt className="dm">{name}</dt>
    <dd className="n" style={{ fontWeight: 600, color }}>{value}</dd>
  </div>
);

const SOURCES: [name: string, needs: string, art: string, child?: boolean][] = [
  ['Customer and hub apps', 'an Expo build', overview.apps],
  ['Dashboard', 'its address', overview.dashboard],
  ['API', 'the staging address', overview.api],
  ['ML service', 'the API first', overview.ml, true],
  ['Postgres and PostGIS', 'DATABASE_URL', overview.postgres, true],
  ['Redis', 'REDIS_URL', overview.redis, true],
  ['Simulator', 'the API first', overview.simulator, true],
];
const COLUMNS: [string, number, number][] = [['Version', 476, 84], ['Last deploy', 574, 92], ['Requests', 680, 74], ['Errors', 768, 60], ['Slowest 5%', 842, 74]];
const CONNECT: [string, string, string?][] = [
  ['API health check', 'GET /api/v1/health every minute', 'Shows if SkyDrop is up'],
  ['GitHub Actions', 'Connected at 14:02. Waiting for the first run'],
  ['Prometheus', 'Needs PROMETHEUS_URL', 'Shows errors and slow requests'],
  ['Host metrics', 'Needs the exporter on EC2', 'Shows memory and load'],
];

export function InfraOverview() {
  return (
    <Frame
      page="Overview"
      sideName="Connect and changes"
      side={
        <>
          <h2 className="j" style={{ ...at(24, 18, 252), ...text(20, 28, 600) }}>To connect, best first</h2>
          <ol style={at(24, 68)}>
            {CONNECT.map(([name, detail, shows], i) => (
              <li key={name} style={{ ...at(0, i * 88, 252), height: 84 }}>
                <span className="n grid place-items-center" style={{ ...at(0, -1, 28), height: 28, borderRadius: 14, ...text(14, 20, 700), ...(shows ? { border: '1.5px solid #7E92AD' } : { background: '#E8EEF7', color: '#0E1B2C' }) }}>
                  {shows ? i + 1 : <Icon d={OK} width={3} />}
                </span>
                <b className="block" style={{ marginLeft: 42, ...text(15, 20, 600) }}>{name}</b>
                <span className="dm block" style={{ margin: '1px -2px 0 42px', ...text(13, 18) }}>{detail}</span>
                {shows && <span className="block" style={{ margin: '1px 0 0 42px', ...text(13, 18) }}>{shows}</span>}
              </li>
            ))}
          </ol>
          <h2 className="j" style={{ ...at(24, 430, 252), paddingTop: 17, borderTop: LINE, ...text(20, 28, 600) }}>What changed</h2>
          <Svg xml={overview.changes} style={at(20, 492)} />
          <p style={{ ...at(56, 496, 220), ...text(14, 20, 600) }}>GitHub Actions connected</p>
          <p className="dm" style={{ ...at(56, 517, 220), fontSize: 13 }}>14:02, by Priya</p>
          <p className="dm" style={{ ...at(56, 592, 210), ...text(14, 20) }}>Your first deploy appears here</p>
          <p className="dm" style={{ ...at(56, 678, 210), ...text(14, 20) }}>Incidents appear here too, on the same line</p>
          <p className="dm" style={{ ...at(24, 838, 252), fontSize: 13 }}>Secrets are never shown. You only see Set or Missing.</p>
        </>
      }
    >
      <h1 className="j" style={{ ...at(24, 18), ...text(20, 28, 700) }}>Overview</h1>
      <p className="dm" style={at(126, 23)}>Staging, opened for the first time</p>
      <h2 className="j whitespace-nowrap" style={{ ...at(24, 72, 880), ...text(48, 56, 600) }}>We can’t tell yet if SkyDrop is up</h2>
      <p className="dm" style={{ ...at(24, 136, 840), ...text(16, 24) }}>1 of 9 sources is connected and it has sent nothing so far. Start with the API, four services hang from it.</p>
      <div className="dm" aria-hidden="true" style={{ fontSize: 12 }}>
        <span style={at(24, 232)}>Request path</span>
        {COLUMNS.map(([name, x]) => <span key={name} style={at(x, 232)}>{name}</span>)}
      </div>
      <ol>
        {SOURCES.map(([name, needs, art, child], i) => (
          <li key={name} style={{ ...at(0, 258 + i * 68, 940), height: 68 }}>
            {name === 'API' && <i style={{ ...at(0, 4, 940), height: 60, background: '#18263B' }} />}
            <div style={at(child ? 122 : 78, 17)}><Svg xml={art} /></div>
            <b style={{ ...at(child ? 170 : 126, 13, 280), ...text(16, 22, 600) }}>{name}</b>
            <span className="dm whitespace-nowrap" style={{ ...at(child ? 170 : 126, 35), ...text(13, 18) }}>Not connected yet, needs {needs}</span>
            {name === 'API' ? (
              <button type="button" className="mb" style={{ ...at(560, 13, 356), height: 42 }}>Connect the API health check</button>
            ) : (
              COLUMNS.map(([column, x, w]) => (
                <span key={column} style={{ ...at(x, 22, w), height: 24, border: '1px dashed #5C7294', borderRadius: 5 }}>
                  <span className="sr-only">{column}: no data</span>
                </span>
              ))
            )}
          </li>
        ))}
      </ol>
      <Svg xml={overview.path} style={at(0, 0)} />
      <div className="flex" style={{ ...at(24, 764, 892), gap: 36, paddingTop: 16, borderTop: LINE, fontSize: 13 }}>
        <span className="flex items-center" style={{ gap: 8 }}><Svg xml={overview.none} /> Not connected, so no value is shown</span>
        <span className="flex items-center" style={{ gap: 8 }}><i style={{ width: 44, height: 18, border: '1px dashed #5C7294', borderRadius: 4 }} /> A number will land here</span>
      </div>
      <p className="dm" style={at(24, 838, 860)}>Nothing here turns green until a real check answers. Zero and 100% are measurements, so they stay blank too.</p>
    </Frame>
  );
}

const RUNS: [string, string, string, string, string, string, string, string][] = [
  ['4f2c91a', 'Return days_left from the server clock', 'Asha', 'API', 'Today 11:20', '3 m 41 s', 'None', 'Live'],
  ['b81e07d', 'Expiry screen for tablets', 'Dev', 'Dashboard', 'Today 10:52', '1 m 12 s', 'None', 'Live'],
  ['9ac3352', 'Add inventory_batches table', 'Asha', 'API', 'Yesterday 17:05', '4 m 08 s', 'Ran', 'Done'],
  ['e07d1f4', 'Risk model v1', 'Priya', 'ML service', 'Yesterday 15:30', '6 m 20 s', 'None', 'Live'],
  ['c5518be', 'Hatch style on zones', 'Dev', 'Dashboard', 'Thu 18:44', '1 m 09 s', 'None', 'Done'],
  ['77a0b2c', 'Airspace zone editor', 'Asha', 'API', 'Thu 16:10', '2 m 55 s', 'Ran', 'Failed'],
  ['77a0b2c', 'Airspace zone editor, second try', 'Asha', 'API', 'Thu 16:38', '3 m 32 s', 'Ran', 'Done'],
  ['31f9d60', 'Battery curve per drone', 'Kabir', 'Simulator', 'Wed 12:15', '2 m 02 s', 'None', 'Live'],
];

export function InfraDeployments() {
  return (
    <Frame
      page="Deployments"
      sideName="Deploy 4f2c91a"
      side={
        <>
          <div className="flex items-center justify-between" style={at(24, 22, 252)}>
            <h2 className="j n" style={text(20, 28, 600)}>4f2c91a</h2>
            <Example />
          </div>
          <p style={{ ...at(24, 56, 252), ...text(15, 22) }}>Return days_left from the server clock</p>
          <dl style={at(24, 116, 252)}>
            {[['Jira', 'SKY-214', '#8FBAFF'], ['Lint and types', 'Passed'], ['Tests', '212 passed'], ['Secret scan', 'Clean'], ['Migration', 'None'], ['Started by', 'Merge to main']].map(([name, value, color]) => (
              <Fact key={name} name={name} value={value} height={42} size={14} color={color} />
            ))}
          </dl>
          <a href="#" className="lk flex items-center" style={{ ...at(24, 368, 252), gap: 8, height: 42, borderTop: LINE, fontSize: 14 }}>Open the log <Icon d={OUT} size={15} /></a>
          <section style={{ ...at(24, 440, 252), paddingTop: 18, borderTop: LINE }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Going back</h3>
            <p className="dm" style={{ marginTop: 6, ...text(14, 21) }}>The deploy before this one ran a migration. Rolling back past it keeps the new table, so check with Asha first.</p>
          </section>
          <button type="button" className="ob" style={{ ...at(24, 584, 252), gap: 8, height: 44, fontSize: 14 }}>Roll back in GitHub <Icon d={OUT} size={15} /></button>
          <section style={{ ...at(24, 664, 252), paddingTop: 18, borderTop: LINE }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Mobile builds</h3>
            <p className="dm" style={{ marginTop: 6, ...text(14, 21) }}>Not connected yet, needs an Expo token. App builds and over-the-air updates will show here.</p>
          </section>
          <button type="button" className="mb" style={{ ...at(24, 832, 252), height: 44 }}>Connect Expo</button>
        </>
      }
    >
      <h1 className="j" style={{ ...at(24, 18), ...text(20, 28, 700) }}>Deployments</h1>
      <div style={at(158, 22)}><Example /></div>
      <p className="dm" style={at(238, 23)}>Every value on this page is an example until GitHub Actions sends a run.</p>
      {[
        ['Staging', '4f2c91a', 'Return days_left from the server clock', 'Asha, API, 2 h 50 min ago'],
        ['Demo', '9ac3352', 'Add inventory_batches table', 'Asha, API, yesterday at 17:05, 1 deploy behind'],
      ].map(([where, commit, change, by], i) => (
        <section key={where} style={at(i ? 500 : 24, 64, 440)}>
          <h2 className="dm" style={{ height: 22, fontSize: 14 }}>{where} is running</h2>
          <p className="j n" style={text(48, 54, 600)}>{commit}</p>
          <p style={{ marginTop: 6, ...text(16, 22, 600) }}>{change}</p>
          <p className="dm" style={{ marginTop: 2, ...text(14, 20) }}>{by}</p>
        </section>
      ))}
      <Svg xml={deploys.week} style={at(0, 220)} />
      <table className="infra-runs n" style={at(0, 512, 940)}>
        <thead>
          <tr>{['Commit', 'Change', 'By', 'Service', 'When', 'Took', 'Migration', 'Result'].map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {RUNS.map((r, i) => (
            <tr key={r[0] + r[4]} style={i ? undefined : { background: '#24344D' }}>
              <th scope="row">{r[0]}</th>
              <td>{r[1]}</td>
              <td className="dm">{r[2]}</td>
              <td>{r[3]}</td>
              <td className="dm">{r[4]}</td>
              <td className="dm">{r[5]}</td>
              <td className={r[6] === 'None' ? 'dm' : undefined}>{r[6]}</td>
              <td>
                <span className="flex items-center" style={{ gap: 6, ...(r[7] === 'Failed' ? { color: '#FF9DA0', fontWeight: 600 } : {}) }}>
                  {r[7] === 'Failed' ? <Icon d="M6 6l12 12M18 6L6 18" size={16} width={2.6} color="#FF6B6E" /> : <Icon d={OK} size={16} width={2.6} color="#3DD68C" />}
                  {r[7]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  );
}

export function InfraService() {
  return (
    <Frame
      page="Services"
      sideName="Service facts"
      side={
        <div style={{ padding: '20px 24px' }}>
          <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
            <h2 className="j" style={text(20, 28, 600)}>Right now</h2>
            <Example />
          </div>
          <dl>
            {[['Health check', 'Answered 20 s ago'], ['Version', 'e07d1f4'], ['Model files', 'eta_v2, risk_v1'], ['Host', 'EC2, t4g.small'], ['Owner', 'Priya']].map(([name, value]) => <Fact key={name} name={name} value={value} height={36} size={13} />)}
          </dl>
          <p className="dm" style={{ paddingTop: 12, borderTop: LINE }}>3 days of history. Uptime is shown after 30 days.</p>
          <h2 className="j" style={{ margin: '34px 0 10px', ...text(20, 28, 600) }}>Settings on the host</h2>
          <dl>
            {['ML_SERVICE_TOKEN', 'DATABASE_URL', 'MODEL_DIR'].map((name) => <Fact key={name} name={name} value="Set" height={36} size={13} />)}
            <Fact name="SENTRY_DSN" value="Missing" height={36} size={13} color="#FFC24D" />
          </dl>
          <p className="dm" style={{ paddingTop: 12, borderTop: LINE }}>Values are never shown here. Without SENTRY_DSN the errors above come from the log only.</p>
          <button type="button" className="mb" style={{ width: 252, height: 44, marginTop: 20 }}>Add SENTRY_DSN</button>
          <div className="absolute" style={{ left: 24, bottom: 22, width: 252, paddingTop: 10, borderTop: LINE, fontSize: 14 }}>
            {['What to do when it is down', 'Open /ml/v1/health'].map((name) => (
              <a key={name} href="#" className="lk flex items-center justify-between" style={{ height: 36 }}>{name}<Icon d={OUT} size={15} /></a>
            ))}
          </div>
        </div>
      }
    >
      <a href="#" className="lk" style={at(24, 22)}>Services</a>
      <h1 className="j" style={{ ...at(24, 42), ...text(34, 42, 600) }}>ML service</h1>
      <div style={at(216, 54)}><Example /></div>
      <p className="dm" style={{ ...at(24, 90, 890), ...text(16, 24) }}>Up. Half of requests take about 0.2 s or less. One short slowdown followed Friday’s deploy at 15:30.</p>
      <div className="flex justify-between" style={at(24, 134, 892)}>
        <h2 style={{ fontSize: 14, fontWeight: 600 }}>How long requests take, in milliseconds</h2>
        <span className="dm">Fri 19 Feb, all day</span>
      </div>
      <Svg xml={service.day} style={at(24, 158)} />
      <i style={{ ...at(0, 614, 940), height: 1, background: '#24344D' }} />
      <h2 className="j" style={{ ...at(24, 634, 250), ...text(20, 28, 600) }}>If this stops</h2>
      <p style={{ ...at(24, 666, 290), ...text(14, 21) }}>Orders still work. The API answers <b>ML_SERVICE_ERROR</b> and uses the rule based delivery time.</p>
      <Svg xml={service.chain} style={at(364, 634)} />
      <div style={{ fontSize: 13 }}>
        <span style={at(364, 684, 140)}>API calls it</span>
        <b className="text-center" style={{ ...at(560, 684, 134), fontWeight: 600 }}>ML service</b>
        <span className="text-right" style={at(790, 684, 126)}>Postgres, reads</span>
      </div>
      <section style={at(24, 756, 892)}>
        <h2 style={{ marginBottom: 6, fontSize: 14, fontWeight: 600 }}>Recent errors, personal data removed</h2>
        <ul className="n">
          {[
            ['15:34', 'TimeoutError in /ml/v1/risk/score, model still loading', '3 times'],
            ['15:51', 'ValidationError in /ml/v1/coldchain/risk, outside_c missing', '2 times'],
            ['07:30', 'ConnectionError to Postgres', 'once'],
          ].map(([time, what, times]) => (
            <li key={time} className="grid items-center" style={{ gridTemplateColumns: '64px 1fr 70px', height: 34, borderTop: LINE }}>
              <span className="dm">{time}</span>
              {what}
              <span className="dm text-right">{times}</span>
            </li>
          ))}
        </ul>
      </section>
    </Frame>
  );
}
