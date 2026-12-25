// Sample states for /dev/gallery/<page>, used by tools/design/shoot-web.mjs. All values are the design's samples.
import type { ReactNode } from 'react';
import { Sidebar } from '../Sidebar';
import { OpsLogin } from './RO01';
import { DronesOffView, LiveMapView, OrderTimes, type Mark, type TimedOrder } from './RO02';
import { scenes as liveMap } from './scenes-ro02map';
import { scenes as off } from './scenes-ro03';
import { Icon, Svg } from './Svg';
import { Battery, OrdersView, OrderView, PHONE, RiskSide, Search, type OrderRow } from './RO04';
import { scenes as order } from './scenes-ro04';
import { scenes as risk } from './scenes-s7x05';
import { DemandView } from './RO05';
import { PeakFailedView, PeakView, type Block, type HourRange } from './RO06';
import { AccuracyView, DayBars, StepBars } from './RO10';
import { ReasonsView } from './RO11';
import { DemoView, PitchView } from './RO12';
import { METRICS, REASONS, SCENES } from './examples';
import { StockSide, StockView } from './RO08';
import { ConfirmPanel, DroneSide, FleetView, type DroneRow } from './RO09';
import { AirField, AirList, AirspaceView, AirTitle, Compare, DayLine, LOCK } from './S7x03';
import { Answered, Asked, AskView, Refused, TodayView } from './S7x04';
import { KiteView } from './S7x06';
import { Assumed, VersusView } from './S8x01';
import { HEAT, PlannerView, Steps } from './S8x02';
import { PhotoChecksView } from '../../pages/s8/PhotoChecks';
import { samplePhotos } from '../../pages/s8/Gallery';
import { DamageView, Decided, RentalView, type RentalBar } from './S9x12';
import { scenes as rent } from './scenes-s9x12';
import { InfraDeployments, InfraOverview, InfraService } from './Infra';
import { SosView } from './S9x11';
import { scenes as sos } from './scenes-s9x11';
import { scenes as planner } from './scenes-s8x02';
import { scenes as versus } from './scenes-s8x01';
import { scenes as air } from './scenes-s7x03';
import { scenes as today } from './scenes-s7x04';
import { scenes as stock } from './scenes-ro08';
import { scenes as fleet } from './scenes-ro09';
import { FLIGHTS, HOURS, OLDER, STOCK, TODAY, WEEK } from './samples';
import { scenes as demand } from './scenes-ro05';
import { scenes as failed } from './scenes-ro07';

const none = () => {};

/** The page beside the rail, with `path` marked as the open item. */
function Shell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="flex bg-d-bg text-d-text" style={{ height: 900 }}>
      <Sidebar current={path} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

const t = (id: string, detail: string, mark: Mark, promised: [number, number], arrives?: number): TimedOrder => ({ id, to: '#', detail, mark, promised, arrives });
const times: TimedOrder[] = [
  { ...t('SD-2407', 'Garud-8, held', 'held', [2, 10]), held: true, late: 'no arrival yet' },
  t('SD-2398', 'Sana, at the desk', 'bike', [-12, 0], 0),
  t('SD-2399', 'Rakesh, stop 1 of 1', 'bike', [-7, 5], 2),
  t('SD-2409', 'Garud-1, flying', 'flying', [-1, 7], 2),
  t('SD-2403', 'Imran, stop 1 of 3', 'bike', [-6, 6], 3),
  t('SD-2411', 'Garud-4, flying', 'flying', [1, 9], 3),
  t('SD-2400', 'Neel, stop 1 of 2', 'bike', [-6, 6], 4),
  t('SD-2404', 'Kabir, on foot', 'walk', [-2, 6], 4),
  t('SD-2402', 'Hiral, stop 1 of 1', 'bike', [-4, 8], 5),
  t('SD-2405', 'Imran, stop 2 of 3', 'bike', [4, 16], 11),
  t('SD-2406', 'Neel, stop 2 of 2', 'bike', [8, 20], 14),
  t('SD-2412', 'Garud-2, leaves 18:12', 'charging', [17, 25], 18),
  t('SD-2410', 'Garud-3, leaves 18:19', 'home', [16, 26], 20),
  t('SD-2408', 'Imran, stop 3 of 3', 'bike', [16, 28], 23),
];
const Placed = ({ xml, left, top }: { xml: string; left: number; top: number }) => <Svg xml={xml} style={{ position: 'absolute', left, top }} />;
const Line = ({ left = 24, top, dim, children }: { left?: number; top: number; dim?: boolean; children: ReactNode }) => (
  <div className={`absolute ${dim ? 'dm' : 's n'}`} style={{ left, top, width: 190, fontSize: dim ? 13 : 15, lineHeight: dim ? '18px' : '20px' }}>
    {children}
  </div>
);

const at = (hm: string) => Date.parse(`2027-02-20T${hm}:00+05:30`);
const row = (id: string, time: string, who: string, place: string, n: number, mode: 'drone' | 'bike', note?: string): OrderRow => ({ id, time, who, place, size: n === 1 ? '1 item' : `${n} items`, mode, note });

const ranges = (rows: number[][]): HourRange[] => rows.map(([low, mid, high, came], i) => ({ hour: i + 6, low, mid, high, came }));
const block = (from: number, to: number, drones: number, operators: number, more: Partial<Block> = {}): Block => ({ from, to, drones, operators, ...more });
const area = (name: string, share: number, orders: number, low: number, mid: number, high: number) => ({ name, share: `${share}% of all`, orders, low, mid, high });

const drone = (n: number, sub: string, mark: DroneRow['mark'], battery: number, days: number, i: number, more: Partial<DroneRow> = {}): DroneRow => ({
  id: `Garud-${n}`,
  name: `Garud-${n}`,
  sub,
  mark,
  battery,
  service: `${days} days`,
  serviceSoon: days < 3,
  flights: FLIGHTS[i],
  ...more,
});
const drones = [
  drone(1, 'Navrangpura, flying', 'flying', 66, 9, 0, { flyingNow: true }),
  drone(2, 'Navrangpura, charging', 'charging', 62, 16, 1, { charging: [17.77, 18.2] }),
  drone(3, 'Navrangpura, coming home', 'home', 44, 4, 2, { flyingNow: true, servicedAt: 11.78 }),
  drone(5, 'Navrangpura, ready', 'ready', 100, 21, 3),
  drone(4, 'Satellite, flying', 'flying', 71, 12, 4, { flyingNow: true }),
  drone(7, 'Satellite, ready', 'ready', 94, 2, 5),
  drone(6, 'Maninagar, held', 'held', 88, 30, 6, { hold: [17.667, 19] }),
  drone(8, 'Maninagar, held', 'held', 91, 18, 7, { hold: [17.667, 19] }),
];

const menu = (label: string) => (
  <button key={label} className="flex items-center gap-1.5 whitespace-nowrap" style={{ height: 36 }}>
    {label}
    <Icon size={16} d="M5 9l7 7 7-7" />
  </button>
);

const feb8 = (n: number) => new Date(Date.UTC(2027, 1, 8 + n)).toISOString().slice(0, 10);
const rental = (look: RentalBar['look'], at: number, days: number, text: string, cleaning: number): RentalBar[] => [
  { look, from: feb8(at), to: feb8(at + days - 1), text },
  ...(cleaning ? [{ look: 'cleaning' as const, from: feb8(at + days), to: feb8(at + days + cleaning - 1) }] : []),
];

const PAGES: Record<string, () => JSX.Element> = {
  'RO-01': () => (
    <OpsLogin
      phone="98240 11372"
      onPhone={none}
      onChange={none}
      code={{ value: '4821', onChange: none, sent: 'Sent just now', again: 'New code in 0:24' }}
      submit={{ label: 'Sign in' }}
      onSubmit={none}
    />
  ),
  'RO-02': () => (
    <Shell path="/">
      <LiveMapView
        clock="Sat 20 Feb, 18:04, updated 2 s ago"
        headline="13 of 14 open orders are on time. SD-2407 has no pad to leave from."
        drones={{ on: true, onToggle: none }}
        tools={
          <button aria-label="Map layers" className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 10, background: '#18263B' }}>
            <Icon d="M12 3l9 5-9 5-9-5zM4 13l8 4.5 8-4.5" />
          </button>
        }
        map={
          <>
            <Placed xml={liveMap.map} left={0} top={-118} />
            <div className="n absolute" style={{ left: 619, top: 279, width: 240, background: '#0A1320', borderRadius: 12, padding: '12px 14px', lineHeight: '19px' }}>
              <b style={{ fontSize: 15, lineHeight: '22px' }}>Garud-1, autonomous</b>
              <p className="dm">
                SD-2409, lands 18:06
                <br />
                55 m high, 13 m/s, 66% charged
              </p>
              <a href="#" className="lk" style={{ display: 'inline-block', lineHeight: '24px' }}>
                Pause, return or land
              </a>
            </div>
          </>
        }
        legend={[['flying', 'Flying'], ['home', 'Coming home'], ['charging', 'Charging'], ['held', 'Held'], ['ready', 'Ready'], ['locker', 'Locker'], ['desk', 'Desk'], ['garden', 'Garden'], ['closed', 'Closed']]}
        board={{
          title: 'Will they arrive when we said?',
          sub: '99 orders today, 84 delivered, 80 inside the promise.',
          key: true,
          body: <OrderTimes rows={times} now={Date.parse('2027-02-20T18:04:00+05:30')} />,
        }}
        next={{
          title: 'SD-2407 can go by bike now',
          text: 'Sunil is free at Maninagar and would arrive 18:20 to 18:28, about 6 min after the promise.',
          actions: (
            <>
              <button className="mb" style={{ width: 250, height: 48, borderRadius: 12, fontSize: 15, gap: 10 }}>
                <Icon d="M8.5 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21.5 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M8.5 17h7L14 9h-3M14 9l1-3h3M4 11h5l2 3" />
                Give it to Sunil
              </button>
              <button className="ob" style={{ width: 154, height: 48, borderRadius: 12, fontSize: 14, gap: 8 }}>
                <Icon size={18} d="M6 3h4l2 5-2.5 2a12 12 0 0 0 4.5 4.5l2-2.5 5 2v4c0 1-1 2-2 2A16 16 0 0 1 4 5c0-1 1-2 2-2z" />
                Call customer
              </button>
            </>
          ),
        }}
      />
    </Shell>
  ),
  'RO-03': () => (
    <Shell path="/">
      <DronesOffView
        drones={{ on: true, onToggle: none }}
        map={<Placed xml={off.map} left={0} top={-64} />}
        note="Preview. Nothing has changed yet."
        today={{
          title: '99 orders today: 48 by drone, 46 by bike, 5 on foot',
          modes: { drone: 48, bike: 46, walk: 5 },
          rows: [['On time', '95%', '81%'], ['Cost of one order', '₹45.37', '₹54.75'], ['CO₂ of one order', '101.3 g', '206.5 g'], ['Orders that share a trip', '31%', '0%']],
        }}
        ask={{
          kicker: 'Turn drones off?',
          title: 'The 3 drones in the air finish first. Then nothing flies.',
          text: 'The last one is home at 18:14. 3 orders that wait for a drone go by bike, and 2 of them will miss their promise.',
          plan: (
            <div className="relative" style={{ left: -24, marginTop: 8, height: 474 }}>
              <Svg xml={off.plan} />
              <Line top={30} dim><b className="s">In the air now</b></Line>
              <Line top={238} dim><b className="s">Waiting for a drone</b></Line>
              {([[58, 'Garud-1', 'Raipur Gate locker'], [112, 'Garud-4', 'Prahlad Nagar garden'], [166, 'Garud-3', 'Empty'], [272, 'SD-2412', 'Farid takes it'], [326, 'SD-2410', 'Farid takes it'], [380, 'SD-2407', 'Sunil takes it']] as const).map(([y, a, b]) => (
                <div key={a}>
                  <Line top={y}>{a}</Line>
                  <Line top={y + 20} dim>{b}</Line>
                </div>
              ))}
              <Placed xml={off.key} left={216} top={438} />
            </div>
          ),
          facts: [
            'Each drone finishes its delivery. It turns back early only for wind or low battery, as always.',
            'SOS requests go by rider only until drones are on again.',
            'The 3 customers get a message with the new time. Your name and reason are saved.',
          ],
          reason: (
            <button aria-haspopup="listbox" className="s flex w-full items-center justify-between" style={{ marginTop: 21, height: 48, borderRadius: 12, background: '#18263B', padding: '0 16px', fontSize: 15, flex: 'none' }}>
              <span>
                <span className="dm" style={{ marginRight: 12, fontWeight: 600 }}>Reason</span>Demonstration for visitors
              </span>
              <Icon size={18} d="M5 9l7 7 7-7" />
            </button>
          ),
          keep: 'Keep drones on',
          cancel: none,
          confirm: { label: 'Turn drones off', onClick: none },
        }}
      />
    </Shell>
  ),
  'RO-04': () => (
    <Shell path="/orders">
      <OrderView
        id="SD-2412"
        headline="Waiting 8 minutes for Garud-2 is still the fastest way"
        text="It leaves by itself at 78% and arrives 18:21 to 18:29. The first promise was 18:13 to 18:22. A bike would arrive 15 minutes later."
        actions={
          <>
            <button className="ob" style={{ height: 40, fontSize: 14 }}>Hold order</button>
            <button className="ob" style={{ height: 40, fontSize: 14, gap: 8 }}>
              <Icon size={18} d={PHONE} />
              Call Meena
            </button>
          </>
        }
        ways={{
          chosen: 'g2',
          onChoose: none,
          now: at('18:04'),
          promised: [at('18:21'), at('18:29')],
          first: [at('18:13'), at('18:22')],
          list: [
            { id: 'g2', title: 'Garud-2', sub: 'Charging here, 62%', mark: 'charging', leaves: at('18:12'), arrives: [at('18:21'), at('18:29')] },
            { id: 'bike', title: 'By bike', sub: 'Farid is free now', mark: 'bike', leaves: at('18:06'), arrives: [at('18:36'), at('18:44')] },
            { id: 'g3', title: 'Garud-3', sub: 'Home 18:07 with 40%', mark: 'home', leaves: at('18:26'), arrives: [at('18:35'), at('18:43')] },
          ],
        }}
        map={<Svg xml={order.map} />}
        wait={{ title: 'Why it waits', body: <Battery pct={62} needed={78} reserve={25} /> }}
        inside={{
          art: (
            <div className="flex flex-none items-center" style={{ width: 160, marginLeft: -4, marginTop: 6 }}>
              <Svg xml={order.strip} />
              <Svg xml={order.sachet} />
              <Svg xml={order.tube} />
            </div>
          ),
          items: [['2 strips Paracetamol 650 mg', '₹64'], ['5 sachets ORS', '₹105'], ['1 tube Vitamin C', '₹25']],
          note: 'With ₹25 delivery',
          total: '₹219',
          foot: 'Garud-5 is full but kept for SOS, so it is not offered. No prescription needed. In the air you can only pause, return or land.',
        }}
        steps={[
          { title: 'Placed', sub: 'Customer, app', time: '17:56', done: true },
          { title: 'Paid', sub: '₹219, card, Stripe test mode', time: '17:56', done: true },
          { title: 'Accepted', sub: 'Asha, Navrangpura', time: '17:57', done: true },
          { title: 'Packed and weighed', sub: '215 g, inside the 2.5 kg limit', time: '18:02', done: true },
          { title: 'Leaves', sub: 'Garud-2, by itself', time: '18:12' },
          { title: 'Arrives', sub: 'until 18:29', time: '18:21' },
        ]}
      />
    </Shell>
  ),
  'RO-10': () => (
    <Shell path="/eta">
      <AccuracyView
        tools={['6 to 19 Feb', 'Drone, bike and foot', 'All hubs'].map(menu)}
        headline="81 of 100 orders arrive inside the time we promised"
        text="1,940 orders. One dot is 10 orders, placed by when it came. The times count from the edge of the range."
        field={{
          label: 'SkyDrop: 11 early, 81 inside, 8 late of 100. Simple average: 21 early, 52 inside, 27 late.',
          range: 'The range we promised, 8 minutes wide',
          ours: { 4: 3, 5: 6, 6: 13, 7: 34, 8: 47, 9: 45, 10: 31, 11: 8, 12: 4, 13: 2, 14: 1 },
          simple: { 1: 1, 2: 3, 3: 4, 4: 7, 5: 10, 6: 16, 7: 20, 8: 28, 9: 29, 10: 24, 11: 17, 12: 12, 13: 9, 14: 6, 15: 4, 16: 3, 17: 1 },
          simpleText: '21 early, 52 inside, 27 late',
          early: '11 in 100 early',
          late: '8 in 100 late',
          lateText: 'We broke the promise',
          ticks: true,
        }}
        day={{
          title: 'Friday’s rain did not make more orders late than usual',
          text: 'Late and early orders of each 100, by day in February. Nine of Friday’s 10 late orders came from the rain hold.',
          chart: (
            <DayBars
              labels={['late', 'early']}
              days={[[7, 12], [8, 10], [9, 11], [7, 13], [7, 11], [8, 10], [7, 12], [10, 11], [7, 10], [8, 12], [7, 11], [9, 10], [9, 12], [7, 11]].map(([up, down], i) => ({ label: String(i + 6), up, down, loud: up > 8, now: i === 13 }))}
            />
          ),
          note: 'Friday 19: 10 of 142 orders were late, and 82 of 100 were inside the range.',
        }}
        step={{
          title: 'Waiting for a vehicle is what we misjudge most',
          text: 'How far off each step is, on usual orders. Eight of 10 orders fall between these ends.',
          chart: <StepBars rows={[{ label: 'Pack', early: 1.5, late: 2 }, { label: 'Wait for a drone or rider', early: 1.8, late: 3.6 }, { label: 'Travel', early: 2.6, late: 2.9 }, { label: 'Hand over', early: 0.5, late: 1.1 }]} />,
          note: 'The simple average uses the usual time for that hub and hour. Big changes after the promise: 0.12 for each order. Model eta_legs_v1.',
        }}
      />
    </Shell>
  ),
  'RO-11': () => (
    <Shell path="/peak-time">
      <ReasonsView {...REASONS} tools={['11 to 17 January', 'All hubs', 'Orders'].map(menu)} />
    </Shell>
  ),
  'RO-12': () => (
    <Shell path="/metrics">
      <PitchView
        note="Data version 2027.02.1, worked out today at 17:40"
        headline="Seven numbers for the pitch. None of them is from a real flight."
        rows={METRICS}
        chosen={0}
        onPick={none}
        foot="The system works out every number. Nobody types them, and nobody can remove the notes."
        say="Also needs saying aloud: costs are our own estimates, and no drone partner has checked them."
        onCopy={none}
      />
    </Shell>
  ),
  'RO-13': () => (
    <Shell path="/demo">
      <DemoView
        note="Admins only"
        band="Demo mode, 5 times speed. All data is simulated."
        headline="Wind hold is playing. 1 min 10 s left."
        scenes={SCENES.map((s, i) => ({ ...s, play: `Play, ${[2, 2, 2, 2, 3, 1, 2][i]} min` }))}
        playing="wind"
        onPlay={none}
        onStop={none}
        beats={[
          { x: 36, title: 'Priya starts it', text: 'gusts rise' },
          { x: 198.6, title: 'No new take-offs', text: 'gusts 14.2 m/s' },
          { x: 361.1, title: 'Garud-1 finishes', text: 'box at Raipur Gate' },
          { x: 593.3, title: 'Garud-4 is home', text: 'by itself' },
          { x: 802.3, title: 'Wind drops', above: true },
          { x: 872, title: 'Drones fly again', text: 'hold lifts by itself' },
        ]}
        at={546.9}
        hint="Drones stay autonomous. The demo only changes the weather they read."
        log={[
          { time: '18:05:50', text: 'Garud-1 delivered SD-2409, no new trip' },
          { time: '18:05:15', text: 'Take-offs stopped, gusts 14.2 m/s' },
          { time: '18:04:40', text: 'Wind hold started by Priya, at 5 times speed' },
          { time: '18:02:41', text: 'Reset done, 41 s, seed 42' },
        ]}
        speed={5}
        onSpeed={none}
        speedText="A 9 minute flight takes 1 min 48 s."
        resetText="Last reset 18:02, took 41 s. It puts back:"
        resets={['Orders and stock as at the start', 'Live positions cleared', 'Forecasts loaded', '8 drones home, all full', '3 demo customers ready']}
        onReset={none}
      />
    </Shell>
  ),
  'RO-08': () => (
    <Shell path="/stock">
      <StockView
        note="Made today at 01:30"
        tools={
          <>
            <button className="flex items-center gap-1.5 whitespace-nowrap">
              Maninagar hub
              <Icon size={16} d="M5 9l7 7 7-7" />
            </button>
            <button className="ob" style={{ gap: 8 }}>
              <Icon size={18} d="M12 3v12M7 10l5 5 5-5M4 16v4h16v-4" />
              Export CSV
            </button>
          </>
        }
        headline={<>ORS and paracetamol will probably run out<br />before the next delivery</>}
        rows={STOCK.map(([name, here, week, days, first, last, restock]) => ({ id: name, name, here, week, days, range: [first, last], restock, risk: days < 2 }))}
        chosen="ORS sachets"
        onPick={none}
        ticks={[{ day: 7, label: 'Sat 27' }, { day: 14, label: '6 Mar' }]}
        delivery={{ day: 2, label: 'Mon 22, delivery' }}
        foot="Line: safe days. Soft end: when it may run out, 8 times in 10. White mark: most likely. The forecast is usually 22% off, a simple average is 31% off."
        side={
          <StockSide
            name="ORS sachets"
            here="14 left at Maninagar"
            label="Most likely gone by"
            big="Mon morning"
            text="The delivery comes that evening."
            chart={<Svg xml={stock.history} />}
            todo={['Order 130 sachets today. That covers 14 days and keeps 16 spare. It costs ₹2,730 at shop price.', 'Until Monday, Navrangpura can send 12 sachets with the next rider.']}
            actions={
              <>
                <button className="mb" style={{ height: 52, borderRadius: 12, fontSize: 15 }}>Send to Maninagar hub</button>
                <button className="ob" style={{ height: 44, fontSize: 14 }}>Ask Navrangpura for 12</button>
              </>
            }
            foot={<p className="dm" style={{ fontSize: 14, lineHeight: '21px' }}>The hub decides. Nothing is ordered until someone at Maninagar says yes.</p>}
          />
        }
      />
    </Shell>
  ),
  'RO-09': () => (
    <Shell path="/fleet">
      <FleetView
        tools={
          <>
            <button className="ob" style={{ gap: 8 }}><Icon size={18} d="M12 2l6 7-6 8-6-8zM12 2v15M6 9h12M12 17c0 3-4 1-4 5" />Kite season</button>
            <button className="ob" style={{ gap: 8 }}><Icon size={18} d="M12 5v14M5 12h14" />Hold a hub</button>
          </>
        }
        headline="6 of 8 drones can fly. Gusts are 1.8 m/s below the limit."
        text="44 deliveries flown today. Two drones wait at Maninagar while people work on the roof."
        rows={drones}
        chosen="Garud-1"
        onPick={none}
        now={{ at: 18.066, label: '18:04' }}
        weather={{
          chart: (
            <div className="relative flex-none" style={{ width: 572 }}>
              <h2 className="j absolute" style={{ left: 24, top: 14, fontSize: 17, lineHeight: '24px', fontWeight: 600 }}>Gusts today</h2>
              <Svg xml={fleet.sock} style={{ position: 'absolute', left: 12, top: 44 }} />
              <Svg xml={fleet.gusts} style={{ position: 'absolute', left: 12, top: 30 }} />
            </div>
          ),
          limits: [
            { label: 'Wind', value: '7.6 m/s', limit: 'limit 10' },
            { label: 'Rain', value: '0 mm/h', limit: 'limit 2' },
            { label: 'Heat', value: '31 °C', limit: 'limit 45' },
            { label: 'View', value: '6 km', limit: 'at least 1' },
          ],
          note: 'Checked 18:02, again 18:12',
        }}
        holds={[{ id: '1', title: 'Maninagar roof work', text: '17:40 to 19:00, by Priya. SD-2407 waits for it.', onLift: none }]}
        side={
          <DroneSide
            title="Garud-1 flies itself"
            text="With SD-2409, 55 m high, 13 m/s. It lands at Raipur Gate locker at 18:06 and comes home by itself."
            onCommand={none}
            hints={{ pause: 'It hovers here until you resume it', return_to_hub: 'Turns back, SD-2409 goes by bike', emergency_land: 'Lands at the nearest safe spot' }}
            confirm={
              <ConfirmPanel
                title="Land Garud-1 now?"
                text="It picks the nearest approved spot, 180 m away. SD-2409 will not arrive, and the hub sends a new one by bike. Someone must collect the drone."
                reason={{ value: '', onChange: none, note: 'Saved with your name. Land works after you type.' }}
                no="Let it fly on"
                yes="Land now"
                disabled
                onNo={none}
                onYes={none}
              />
            }
          />
        }
      />
    </Shell>
  ),
  'RO-05': () => (
    <Shell path="/demand">
      <DemandView
        headline={<>At 19:00, Satellite, Maninagar and Navrangpura<br />make 58% of the orders</>}
        tools={['21 Jan to 19 Feb', 'All hubs'].map((label) => (
          <button key={label} className="flex items-center gap-1.5 whitespace-nowrap">
            {label}
            <Icon size={16} d="M5 9l7 7 7-7" />
          </button>
        ))}
        map={<Placed xml={demand.map} left={0} top={-142} />}
        legend={{ title: 'Orders in one cell, 30 days', steps: [1, 3, 5, 8], gap: true }}
        hours={HOURS.map(([orders, low, high], i) => ({ hour: i + 6, orders, low, high }))}
        counted="counted, average day"
        chosen={19}
        playing={false}
        onPlay={none}
        onHour={none}
        side={{
          title: 'Maninagar and Bopal ordered more than the forecast said',
          text: 'The forecast held in 5 of 7 areas. The range should hold in about 8 of 10.',
          key: true,
          areas: [
            area('Satellite', 20, 86, 68.7, 81.9, 95.2),
            area('Maninagar', 20, 84, 48.2, 59.5, 70.8),
            area('Navrangpura', 18, 75, 68.6, 81.8, 95),
            area('Old city', 13, 56, 48.9, 60.3, 71.6),
            area('Bopal', 8, 34, 18.1, 25.4, 32.8),
            area('Bodakdev', 6, 27, 16.9, 24.1, 31.3),
            area('Ghatlodia', 6, 24, 18.5, 25.9, 33.4),
          ],
          note: <p>7 smaller areas have 34 orders together. Their numbers are too small to compare.</p>,
          more: (
            <>
              <h2 className="j" style={{ fontSize: 18, lineHeight: '26px', fontWeight: 600 }}>The striped cells are a gap in our data</h2>
              <p className="dm" style={{ marginTop: 4, fontSize: 14, lineHeight: '21px' }}>People there cannot order yet. No orders does not mean no demand.</p>
              <a href="#" className="lk" style={{ display: 'inline-block', marginTop: 10, fontSize: 14 }}>See them in Hub planner</a>
            </>
          ),
        }}
      />
    </Shell>
  ),
  'RO-06': () => (
    <Shell path="/peak-time">
      <PeakView
        note="Made today at 02:04"
        tabs={['City', 'One hub', 'Reasons'].map((label) => ({ label, on: label === 'City', onPick: none }))}
        headline="The busiest hour should be 19:00, with 10 to 18 orders"
        text="99 orders came in by 18:00. We expect 49 to 68 more before midnight."
        points={ranges(TODAY)}
        peak={19}
        now={{ at: 18.07, label: '18:04' }}
        blocks={[block(6, 10, 4, 1, { past: true }), block(10, 14, 5, 1, { past: true }), block(14, 18, 5, 1), block(18, 22, 6, 2, { peak: true }), block(22, 24, 4, 1)]}
        week={{ title: 'Orders an hour, average of the last 8 weeks', values: WEEK, today: 5, max: 16.5 }}
        foot="Drones are counted for the top of the range: half the orders by drone, two trips an hour each, and one spare. One operator watches up to 5 drones. You have 8 drones, and 2 are held at Maninagar until 19:00."
        trust={{
          big: '10 of 12',
          text: 'finished hours today landed inside the range. That is about right for a range that should hold 8 times in 10.',
          misses: [{ title: '08:00 had 10 orders', text: 'We said 4 to 9.' }, { title: '14:00 had 12 orders', text: 'We said 5 to 11.' }],
          errors: { ours: 2.1, simple: 3.4, note: 'Last 28 days. The simple guess is the average for that weekday and hour.' },
        }}
        plan={{
          title: 'Before 19:00',
          text: 'The range needs 6 drones and 2 operators from 18:00 to 22:00. Now 6 drones can work and Priya watches alone.',
          actions: (
            <>
              <button className="mb" style={{ height: 48, borderRadius: 12, fontSize: 15 }}>Ask a second operator</button>
              <button className="ob" style={{ height: 44, fontSize: 14 }}>See why the forecast says this</button>
            </>
          ),
        }}
      />
    </Shell>
  ),
  'RO-07': () => (
    <Shell path="/peak-time">
      <PeakFailedView
        note="Sat 20 Feb, 07:40"
        headline={<>Last night’s forecast stopped halfway.<br />Today runs on Friday’s, Sunday has none.</>}
        steps={[
          { title: 'Read the orders', text: '02:00, done in 12 s', state: 'done' },
          { title: 'Read the weather', text: '02:01, no answer, 3 tries', state: 'stopped' },
          { title: 'Prepare the numbers', text: 'not started', state: 'waiting' },
          { title: 'Make the forecast', text: 'not started', state: 'waiting' },
          { title: 'Send it here', text: 'not started', state: 'waiting' },
        ]}
        art={<Svg xml={failed.art} />}
        run={{ label: 'Run it again', onClick: none }}
        runNote="Takes about 3 min. It also tries by itself at 08:00. Priya was told at 02:05."
        today={{
          title: 'Today, with Friday’s forecast',
          text: 'A day older, so the ranges are wider. Busiest hour still 19:00, 10 to 20 orders.',
          points: ranges(OLDER).map((p) => (p.hour === 6 ? { ...p, came: 1 } : p)),
          peak: 19,
          now: { at: 7.667, label: '07:40' },
          blocks: [block(6, 10, 4, 1), block(10, 14, 5, 1), block(14, 18, 5, 1), block(18, 22, 6, 2), block(22, 24, 4, 1)],
        }}
        next={{ title: 'Sunday 21 Feb', text: 'No forecast yet. The next one that finishes will fill this in.', note: 'Use the same as last Sunday if you must plan now' }}
        touches={[
          { title: 'Stock forecast', text: 'Made at 01:30. Works.' },
          { title: 'Arrival times', text: 'Live. Work.' },
          { title: 'Live map and orders', text: 'Work.' },
          { title: 'Peak alerts to hubs', text: 'Off until a new forecast', bad: true },
        ]}
      />
    </Shell>
  ),
  'S7x-05': () => (
    <Shell path="/orders">
      <OrdersView
        search={<Search onSearch={none} />}
        headline="2 orders need a check"
        check={[row('SD-2452', '21:48', 'New, ends 7781', 'Vastrapur, door', 2, 'bike', 'Call first'), row('SD-2446', '21:21', 'ends 2291', 'Bodakdev, door', 1, 'bike', 'Check pin')]}
        chosen="SD-2452"
        onOpen={none}
        clear={{
          title: '13 clear since 20:30',
          rows: [
            row('SD-2451', '21:44', 'ends 4410', 'Iskcon Cross Road locker', 2, 'drone'),
            row('SD-2450', '21:39', 'ends 3372', 'Prahlad Nagar garden', 1, 'drone'),
            row('SD-2449', '21:33', 'ends 9013', 'Satellite, door', 4, 'bike'),
            row('SD-2448', '21:30', 'ends 1186', 'Raipur Gate locker', 1, 'drone'),
            row('SD-2447', '21:26', 'ends 5520', 'Maninagar, door', 3, 'bike'),
            row('SD-2445', '21:17', 'ends 7044', 'Iskcon Cross Road locker', 2, 'drone'),
            row('SD-2444', '21:09', 'ends 6631', 'Navrangpura, door', 1, 'bike'),
            row('SD-2443', '21:02', 'ends 2958', 'Prahlad Nagar garden', 2, 'drone'),
            row('SD-2442', '20:58', 'ends 8820', 'Paldi, door', 5, 'bike'),
            row('SD-2441', '20:51', 'ends 3107', 'Kankaria locker', 1, 'drone'),
            row('SD-2440', '20:44', 'ends 4495', 'Satellite, door', 2, 'bike'),
            row('SD-2439', '20:40', 'ends 9378', 'Iskcon Cross Road locker', 1, 'drone'),
            row('SD-2438', '20:33', 'ends 1264', 'Vastrapur, door', 3, 'bike'),
          ],
        }}
        side={
          <RiskSide
            id="SD-2452"
            map={<Svg xml={risk.map} />}
            title="Call before dispatch"
            text="SD-2452, 2 items, demo payment. Customer ends 7781, placed at 21:48."
            reasons={[
              { label: 'First order from this phone', points: 0.22 },
              { label: 'Pin 430 m from the typed address', points: 0.19 },
              { label: 'Placed late, 21:48', points: 0.12 },
              { label: 'Every order starts at', points: 0.18, base: true },
            ]}
            score="0.71"
            ask="Ask: is the address right, and will someone be there?"
            actions={
              <>
                <a href="#" className="mb" style={{ width: 340, height: 52, borderRadius: 12, fontSize: 16, gap: 10 }}>
                  <Icon d={PHONE} />
                  Call customer
                </a>
                <button className="ob" style={{ width: 184, height: 52, borderRadius: 12, fontSize: 15 }}>Mark confirmed</button>
              </>
            }
            foot="Model risk_v1, trained on simulated orders"
          />
        }
      />
    </Shell>
  ),
  'S7x-03': () => (
    <Shell path="/airspace">
      <AirspaceView
        mode="draw"
        onMode={none}
        map={<Placed xml={air.map} left={0} top={0} />}
        legend={false}
        onLegend={none}
        yellow
        onYellow={none}
        strip={
          <div className="relative" style={{ height: 211 }}>
            <Placed xml={air.strip} left={0} top={-1} />
            <div className="absolute" style={{ left: 0, top: 127, width: 1040 }}>
              <DayLine
                date="Sat 20 Feb"
                now={{ at: 12.667, label: '12:40 now' }}
                zones={[
                  { name: 'VIP movement, Ashram Road', from: 8, to: 14, chosen: true },
                  { name: 'Festival ground, GMDC', from: 19, to: 23.98 },
                ]}
              />
            </div>
          </div>
        }
        side={
          <>
            <AirTitle title="VIP movement, Ashram Road">Saved at 12:39. Garud-1 planned its own way around.</AirTitle>
            <Compare
              rows={[
                { label: 'Distance', before: '3.6 km', now: '4.1 km' },
                { label: 'Flight time', before: '4.6 min', now: '5.2 min' },
                { label: 'Longer than straight', before: '0%', now: '13.9%' },
                { label: 'Energy', before: '33 Wh', now: '38 Wh' },
              ]}
            />
            <div className="grid grid-cols-2 gap-3" style={{ marginTop: 22 }}>
              <AirField label="Starts"><span className="n">Today 08:00</span></AirField>
              <AirField label="Ends"><span className="n">Today 14:00</span></AirField>
            </div>
            <div style={{ marginTop: 12 }}>
              <AirField label="Note"><span className="n">Police notice, ref 4471</span></AirField>
            </div>
            <button className="mb" style={{ marginTop: 18 }}>Done</button>
            <div className="flex justify-between" style={{ marginTop: 14 }}>
              <button className="lk" style={{ height: 32 }}>Edit shape</button>
              <button className="s" style={{ height: 32, color: '#FF8F92' }}>Remove zone</button>
            </div>
            <AirList title="Other temporary zones">
              <li><div>Festival ground, GMDC<span className="dm n">19:00–23:59</span></div></li>
              <li><div>Hospital helipad works<span className="dm n">until Fri</span></div></li>
            </AirList>
            <AirList title="Fixed zones" top={26}>
              <li>
                <div>
                  <span className="flex items-center gap-2"><Icon d={LOCK} size={16} color="#9FB0C7" />Airport, 3 bands</span>
                  <span className="dm">Cannot be edited</span>
                </div>
              </li>
            </AirList>
          </>
        }
      />
    </Shell>
  ),
  'S7x-06': () => (
    <Shell path="/fleet">
      <KiteView
        dates="10 to 17 January 2027"
        on
        onSwitch={none}
        onHours={none}
        days={['Sun 10', 'Mon 11', 'Tue 12', 'Wed 13', 'Thu 14', 'Fri 15', 'Sat 16', 'Sun 17'].map((label, i) => ({ label, when: i < 4 ? 'past' : i === 4 ? 'today' : 'next', tag: i === 4 ? 'Uttarayan' : undefined }))}
        hours={[{ from: 7, to: 19.5 }]}
        now={{ at: 17.267, label: '17:16 now' }}
        pads={{
          title: 'Two pads may still get drones',
          text: 'Short routes only. Line length is the route from the hub.',
          rows: [
            { id: 'a', name: 'Sterling Hospital pad', km: 0.9, on: true },
            { id: 'b', name: 'VS Hospital pad', km: 1.2, on: true },
            { id: 'c', name: 'Iskcon Cross Road locker', km: 2.4, on: false },
            { id: 'd', name: 'Prahlad Nagar garden', km: 3.1, on: false },
          ],
          onPick: none,
        }}
        saved="Saved version 2, 13 Jan by Priya"
        actions={
          <>
            <button className="ob" style={{ width: 120, height: 40 }}>Discard</button>
            <button className="mb" style={{ width: 148 }}>Save changes</button>
          </>
        }
        status={{
          label: 'Until drones can fly again',
          figure: '2 h 14 min',
          text: 'Until 19:30 only the 2 hospital pads get drones.',
          rows: [
            ['Orders moved to bikes today', '23'],
            ['Kite reports from riders', '4, near Maninagar'],
            ['Started today at', '07:00'],
          ],
        }}
        message="Kite season: drone deliveries only before 07:00 and after 19:30 until 17 Jan. Bikes deliver all day."
        phone={{ title: 'Drones rest until 19:30', bike: '28–36 min', drone: ['Tonight', '19:34–19:42'] }}
      />
    </Shell>
  ),
  'S8x-01': () => (
    <Shell path="/compare">
      <VersusView
        tools={['November 2026', 'All hubs'].map((v) => (
          <button key={v} className="s flex items-center" style={{ height: 36, gap: 6 }}>{v}<Icon d="M6 9l6 6 6-6" size={16} /></button>
        ))}
        headline="The drone gets there while the bike is still in traffic"
        text="Faster on 94.2% of 3,120 delivered orders. The averages below are drawn on one clock."
        race={{ drone: 10.8, bike: 29.4 }}
        pairs={[
          { title: 'Cost of one delivery', drone: 36.95, bike: 54.75, format: (n) => `₹${n.toFixed(2)}` },
          { title: 'CO₂ of one delivery', drone: 11.1, bike: 206.5, format: (n) => `${n.toFixed(1)} g` },
        ]}
        map={<Svg xml={versus.map} />}
        trip="Sample trip at 19:00. Drone ₹37.02, bike ₹55.75"
        assumed={
          <Assumed
            version={4}
            canEdit
            onSave={none}
            values={[
              { key: 'a', label: 'Drone, each flight', value: 15, before: '₹' },
              { key: 'b', label: 'Drone, each km', value: 3.5, before: '₹' },
              { key: 'c', label: 'Operator, each hour', value: 250, before: '₹' },
              { key: 'd', label: 'Drones for one operator', value: 5 },
              { key: 'e', label: 'Bike, each delivery', value: 40, before: '₹' },
              { key: 'f', label: 'Bike, each km', value: 2.5, before: '₹' },
              { key: 'g', label: 'Drone CO₂, each km', value: 3, after: 'g' },
              { key: 'h', label: 'Bike CO₂, each km', value: 35, after: 'g' },
            ]}
          >
            <p>Average trip: drone 3.7 km, bike 5.9 km. Drone time adds 2 min for takeoff and landing and 0.5 min to lower the box.</p>
            <p style={{ marginTop: 8 }}>Bike route from OpenRouteService, times the traffic factor (1.6 at 19:00), plus 3 min to park. All costs are team estimates.</p>
          </Assumed>
        }
      />
    </Shell>
  ),
  'IDx-01': InfraOverview,
  'IDx-02': InfraDeployments,
  'IDx-03': InfraService,
  'S9x-12': () => (
    <Shell path="/rentals">
      <RentalView
        headline="HT-01 is 2 days late and booked again tomorrow"
        from="2027-02-08"
        days={35}
        today="2027-02-20"
        groups={[
          {
            title: 'Health at home',
            units: [
              { tag: 'BP-01', item: 'bp', late: false, bars: [...rental('finished', 3, 3, 'RN-0106', 1), ...rental('customer', 11, 7, 'RN-0119', 1)] },
              { tag: 'BP-02', item: 'bp', late: false, bars: [...rental('finished', 2, 7, 'RN-0109', 1), ...rental('booked', 16, 7, 'RN-0122', 1)] },
              { tag: 'CR-05', item: 'crutches', late: false, bars: [...rental('customer', 8, 7, 'RN-0115', 1)] },
              { tag: 'CR-07', item: 'crutches', late: false, bars: [...rental('finished', 1, 11, 'RN-0112', 1), ...rental('booked', 18, 14, 'RN-0123', 1)] },
            ],
          },
          {
            title: 'Study and tech',
            units: [
              { tag: 'CA-01', item: 'calculator', late: false, bars: [...rental('customer', 7, 7, 'RN-0113', 1), ...rental('booked', 21, 7, 'RN-0125', 1)] },
              { tag: 'CA-02', item: 'calculator', late: false, bars: [...rental('finished', 2, 3, 'RN-0110', 1), ...rental('customer', 10, 7, 'RN-0120', 1)] },
              { tag: 'PJ-01', item: 'projector', late: false, bars: [...rental('customer', 11, 2, '', 1), ...rental('booked', 25, 2, '', 1)] },
              { tag: 'PJ-02', item: 'projector', late: false, bars: [...rental('finished', 9, 2, '', 0), ...rental('repair', 11, 7, 'Repair, new lens', 0)] },
            ],
          },
          {
            title: 'Tools and trips',
            units: [
              { tag: 'HT-01', item: 'toolkit', late: true, bars: [...rental('customer', 3, 7, 'RN-0111', 0), ...rental('late', 10, 3, '2 days late', 0), ...rental('booked', 13, 7, 'RN-0121', 1)] },
              { tag: 'HT-02', item: 'toolkit', late: false, bars: [...rental('finished', 0, 4, 'RN-0107', 1), ...rental('free', 13, 7, 'Free here', 0), ...rental('booked', 24, 7, 'RN-0127', 1)] },
              { tag: 'TN-01', item: 'tent2', late: false, bars: [...rental('finished', 4, 4, 'RN-0114', 2), ...rental('held', 18, 7, 'RN-0128', 2), ...rental('booked', 30, 3, 'RN-0129', 2)] },
              { tag: 'TN-02', item: 'tent2', late: false, bars: [...rental('customer', 11, 3, 'RN-0117', 2), ...rental('booked', 29, 5, 'RN-0124', 1)] },
            ],
          },
        ]}
        footer={
          <>
            <div className="min-w-0 flex-1">
              <p style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600 }}>RN-0121 needs a hand-tool kit from Sun 21 to Sun 28 Feb.</p>
              <p className="dm" style={{ marginTop: 2, fontSize: 14, lineHeight: '20px' }}>HT-02 is free then, with a cleaning day on each side. The dates stay the same.</p>
            </div>
            <button type="button" className="ob" style={{ width: 124, height: 48, fontSize: 14 }}>Call customer</button>
            <button type="button" className="mb" style={{ width: 250, height: 48, fontSize: 15 }}>Move RN-0121 to HT-02</button>
          </>
        }
        side={
          <DamageView
            title="PJ-02 came back with a cracked lens"
            line="Mini projector, booking RN-0108, 2 days"
            photos={[
              { caption: 'Before, 17 Feb', note: 'Placeholder pictures', picture: <Svg xml={rent.before} /> },
              { caption: 'Now, 20 Feb', picture: <Svg xml={rent.after} /> },
            ]}
            keepLabel="We keep for the repair"
            keep="₹2,500"
            split={[65800, 250000, 150000]}
            rows={[
              { label: 'Customer paid', value: '₹4,658' },
              { label: 'Rental cost, 2 days', value: '₹658', look: 'dim' },
              { label: 'Repair, never above the ₹4,000 deposit', value: '₹2,500' },
              { label: 'Goes back to the customer', value: '₹1,500', look: 'good' },
            ]}
          >
            <Decided who="Priya" text="Supervisor, today 10:30. Asha checked the projector in and did not decide the charge." until="Mon 22 Feb, 10:30" note="48 hours. We keep nothing before then.">
              <div className="grid grid-cols-2" style={{ gap: 12, marginTop: 22 }}>
                <button type="button" className="ob" style={{ height: 44, fontSize: 14 }}>Change amount</button>
                <button type="button" className="ob" style={{ height: 44, fontSize: 14 }}>Message them</button>
              </div>
            </Decided>
            <p className="dm" style={{ marginTop: 14, fontSize: 13, lineHeight: '19px' }}>Normal wear is always free.</p>
          </DamageView>
        }
      />
    </Shell>
  ),
  'S9x-11': () => (
    <Shell path="/sos">
      <SosView
        demo
        title="2 SOS requests open"
        requests={[
          { id: 'SOS-0031', title: 'AED, asked by Meena', line: 'SOS-0031, Law Garden, 11:42:08', owner: 'Asha, Navrangpura', time: '8 s', late: false },
          {
            id: 'SOS-0030', title: 'First-aid kit, asked by Jignesh', line: 'SOS-0030, Kankaria Gate, 11:35:40', owner: 'Ravi, Maninagar', time: '1 min 36 s', late: true,
            note: 'Rider Sunil arrived. Nobody has confirmed that the kit is in hand.', call: { label: 'Call Ravi', onCall: none },
          },
        ]}
        selected="SOS-0031"
        onSelect={none}
        closed={[
          { id: 'SOS-0029', title: 'Foil blanket, Paldi', result: 'In hand, rider first' },
          { id: 'SOS-0028', title: 'AED, Navrangpura', result: 'Cancelled by the caller' },
          { id: 'SOS-0027', title: 'Face shield, Maninagar', result: 'In hand, rider first' },
          { id: 'SOS-0026', title: 'First-aid kit, Gota', result: 'In hand, drone first' },
          { id: 'SOS-0025', title: 'AED, Vastrapur', result: 'Could not bring, no rider free' },
        ]}
        map={<Placed xml={sos.map} left={0} top={0} />}
        kits={['AED', 'First aid', 'Blanket', 'Shield']}
        reserve={[
          { id: 'a', hub: 'Navrangpura', warning: 'SOS reduced, no AED', drone: 'Garud-5', rider: 'Farid', kits: [0, 2, 3, 3] },
          { id: 'b', hub: 'Satellite', drone: 'Garud-7', rider: 'Neel', kits: [2, 2, 2, 3] },
          { id: 'c', hub: 'Maninagar', drone: 'Garud-8', rider: 'Hiral', kits: [1, 1, 2, 2] },
        ]}
        side={{
          title: 'Asha owns this',
          hub: 'Navrangpura hub',
          callOwner: <button type="button" className="lk" style={{ fontSize: 14, lineHeight: '20px' }}>Call Asha</button>,
          since: '1 min 12 s',
          sinceText: 'since the request. Someone there is calling 112.',
          steps: [
            { what: 'Meena sent the request', time: '11:42:08' },
            { what: 'Asha confirmed', detail: '13 s after the request', time: '11:42:21' },
            { what: 'Imran left the hub', time: '11:42:49' },
            { what: 'Garud-3 took off', detail: 'by its own route', time: '11:42:55' },
            { what: 'Garud-3 at cruise height', detail: 'last progress, 8 s ago', time: '11:43:12' },
          ],
          next: 'Next: someone says it is in hand',
          actions: (
            <>
              <button type="button" className="ob">Call Meena</button>
              <button type="button" className="ob">Add a rider</button>
            </>
          ),
          drone: {
            name: 'Garud-3', text: 'A supervisor may only do these three things. It keeps 25% battery to come home.',
            note: 'Each one asks you to confirm. Imran keeps riding whatever you choose.', onCommand: none,
          },
        }}
      />
    </Shell>
  ),
  'S8x-04': () => (
    <Shell path="/orders">
      <PhotoChecksView {...samplePhotos} />
    </Shell>
  ),
  'S8x-02': () => (
    <Shell path="/hub-planner">
      <PlannerView
        text="Approximate map, forecast for 30 days"
        map={<Placed xml={planner.map} left={0} top={0} />}
        legend
        shows="plan"
        onShows={none}
        steps={<Steps done={{ 3: 73, 4: 86.1, 5: 90.7 }} today={3} chosen={5} onChoose={none} />}
        lead="With 5 hubs we reach"
        figure="91%"
        sentence="of 196 forecast orders a day. Two new hubs, in Gota and Bopal."
        rows={[
          ['Hubs', '3', '5'],
          ['Orders reached a day', '142', '178'],
          ['Average flight', '5.3 min', '5.4 min'],
        ]}
        uncovered={[
          { id: 'a', name: 'Vatva', colour: HEAT[3], orders: '6 a day' },
          { id: 'b', name: 'Naroda', colour: HEAT[2], orders: '3 a day' },
          { id: 'c', name: 'Nikol', colour: HEAT[1], orders: '2 a day' },
          { id: 'd', name: 'Chandkheda', colour: HEAT[0], orders: '2 a day' },
        ]}
        keep
        onKeep={none}
        yellow
        onYellow={none}
        range={<span className="range n">5 km</span>}
        run={{ label: 'Run plan again', onRun: none }}
        note="Last run took 1.8 s. New hubs are never placed inside the airport’s red zone."
      />
    </Shell>
  ),
  'S7x-04': () => (
    <Shell path="/today">
      <TodayView
        when="Sat 20 Feb, 14:10"
        figure="93%"
        sentence="on time yesterday. A rain hold at 18:10 caused 9 of the 10 late orders."
        middle={
          <div className="relative" style={{ height: 124 }}>
            <Svg xml={today.day} />
            <p className="dm absolute" style={{ left: 0, top: 10, fontSize: 12 }}>Fri 19 Feb, 142 orders</p>
          </div>
        }
        rows={[
          { label: 'Stock-outs', text: '3, all ORS at Maninagar', link: ['See stock', '#'] },
          { label: 'Delivery time error', text: '4.8 min on average, 82% inside the promised range', link: ['See accuracy', '#'] },
          { label: 'Fleet', text: 'Garud-6 is back from maintenance', link: ['See fleet', '#'] },
        ]}
        note="Written at 02:41 from stored numbers only."
        now="Right now, 4 of 8 drones are flying"
        drones={[
          ...[1, 3, 4, 7].map((n) => ({ id: `${n}`, name: `Garud-${n}`, mark: 'flying' as const, sub: 'Flying' })),
          { id: '2', name: 'Garud-2', mark: 'charging', sub: 'Charging, 48%', battery: 48 },
          { id: '8', name: 'Garud-8', mark: 'charging', sub: 'Charging, 71%', battery: 71 },
          { id: '5', name: 'Garud-5', mark: 'ready', sub: 'Ready' },
          { id: '6', name: 'Garud-6', mark: 'ready', sub: 'Ready' },
        ]}
        orders="61 orders so far today. 58 arrived inside the promise and 3 were late."
        ask={
          <AskView ideas={['Which items ran out this week?', 'Which drop points are slowest?']} onAsk={none} value="" onChange={none}>
            <Asked first>Which hubs had more than 10% late orders yesterday when it rained?</Asked>
            <Answered
              text="Two hubs: Navrangpura and Maninagar. Satellite had none."
              columns={[{ label: 'Hub' }, { label: 'Orders', right: true }, { label: 'Late', right: true }, { label: 'Late share', bar: true }]}
              rows={[
                { cells: ['Navrangpura', '56', '7', '12.5%'], share: 1 },
                { cells: ['Maninagar', '28', '3', '10.7%'], share: 0.86 },
              ]}
              sql=""
              ms={84}
              note="Shown on yesterday’s line, 18:10 to 18:40"
            />
            <div style={{ height: 18 }} />
            <Asked>Delete the cancelled orders</Asked>
            <Refused text="I can only read data, not change it." idea="How many orders were cancelled this week?" onAsk={none} />
          </AskView>
        }
      />
    </Shell>
  ),
};

export default function DesignPage({ id }: { id: string }) {
  const Page = PAGES[id];
  return Page ? <Page /> : <div data-testid="not-built" className="p-8 text-d-muted">Gallery “{id}” not built yet</div>;
}
