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
};

export default function DesignPage({ id }: { id: string }) {
  const Page = PAGES[id];
  return Page ? <Page /> : <div data-testid="not-built" className="p-8 text-d-muted">Gallery “{id}” not built yet</div>;
}
