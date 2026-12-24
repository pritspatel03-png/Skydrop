/* eslint-disable @typescript-eslint/no-require-imports -- dev-only sample pictures */
// Sample states for /dev/gallery/<page>?state=, used by tools/design/shoot.mjs.
import type { ReactNode } from 'react';
import { Text, Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@skydrop/ui-native';
import { HubTabBar, type HubTab } from '../hub';
import { HubLogin } from './RH01';
import { BoxArt, DroneBack, HubBoard } from './RH02';
import { HubQuiet } from './RH04';
import { BoxSmall, PhoneBoard, PhoneLogin, PhoneReject, ShelfArt } from './RH12';
import { CameraArt, GelS, NextBox, PadSmall, PhoneLaunchArt, PhoneLaunched, PhoneLoad, PhonePack, PhoneScaleArt, SachetsS, StripsS, SyrupS } from './RH13';
import { BinArt, PhoneRestock, PhoneRx, PhoneStock } from './RH14';
import { BatchSheet, ExpiryBoard, ExpiryPhone, type ExpiryRow } from './S7x07';
import { HubColdPack, TabletsArt } from './S8x05';
import { HubSosAlert, PhoneSosAlert, SosMap } from './S9x08';
import { CameraPlaceholder, HubCheckIn, PhonePickup, WearMark } from './S9x10';
import { HubRxQueue } from './RH10';
import { HubRxReview } from './RH11';
import { HubStock } from './RH08';
import { HubRestock } from './RH09';
import { BoxArt as LoadBox, HubLaunched, HubLoad, LaunchArt, PadArt } from './RH06';
import { DroneReady, GelArt, HubPack, SachetsArt, ScaleArt, StripsArt, SyrupArt } from './RH05';
import { GoingBack, RefundAmount, RejectView, ShelfCount } from './RH03';

const none = () => {};

function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, backgroundColor: theme.colors.background }}>{children}</View>;
}

const rail = (active: HubTab) => <HubTabBar active={active} onPress={none} />;
// The rail adds the status bar inset itself, so this frame starts under the status bar.
function Wide({ active, children }: { active: HubTab; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, marginTop: -insets.top }}>
      <View style={{ flex: 1, paddingLeft: 104, paddingTop: insets.top }}>{children}</View>
      {rail(active)}
    </View>
  );
}
const Pic = ({ source, width, height }: { source: number; width: number; height: number }) => <Image source={source} fadeDuration={0} style={{ width, height }} />;
const Placeholder = ({ left, top }: { left: number; top: number }) => (
  <View style={{ position: 'absolute', left, top, backgroundColor: 'rgba(14,27,44,.88)', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 4 }}>
    <Text style={{ includeFontPadding: false, color: '#FFFFFF', fontFamily: theme.fonts.semibold, fontSize: 16, lineHeight: 22 }}>Placeholder picture</Text>
  </View>
);
// The design's phone height; the emulator's window is a little taller.
const PHONE = { height: 844, overflow: 'hidden' as const };
const phoneBoard = () => (
  <PhoneBoard
    tabs={['All 9', 'New 2', 'Packing 0', 'Ready 2', 'Way 5'].map((t, i) => ({ key: t, label: t.split(' ')[0]!, count: Number(t.split(' ')[1]), on: i === 0, onPress: none }))}
    open={{ label: 'Hub open', toggle: none }}
    orders={[
      { key: 'a', big: 8, unit: 'min', code: 'SD-2412', tag: { label: 'Priority', tone: 'urgent' }, lines: ['Packed, 215 g. Load it on Garud-2, pad 2'], art: <BoxSmall />, trip: { leave: 8, promised: 25, mode: 'drone', leaveAt: '18:12', promisedAt: 'promised 18:29' }, action: btn('Load it') },
      { key: 'b', big: 14, unit: 'min', code: 'SD-2413', tag: { label: 'New', tone: 'plain' }, lines: ['New, drone'], trip: { leave: 14, promised: 29, mode: 'drone', promisedAt: '' }, action: btn('Accept') },
      { key: 'c', big: 15, unit: 'min', code: 'SD-2410', tag: { label: 'Packed', tone: 'done' }, lines: ['Packed, Garud-3'], trip: { leave: 20, promised: 34, mode: 'drone', promisedAt: '' } },
      { key: 'd', big: 23, unit: 'min', code: 'SD-2414', tag: { label: 'New', tone: 'plain' }, lines: ['New, bike'], trip: { leave: 23, promised: 50, mode: 'bike', promisedAt: '' }, action: btn('Accept') },
    ]}
  />
);
const btn = (label: string) => ({ label, onPress: none });
const drone = (leave: number, promised: number, promisedAt: string, leaveAt?: string) => ({ leave, promised, promisedAt, leaveAt, mode: 'drone' as const });

const board = () => (
      <Wide active="orders">
        <HubBoard
          hub="Navrangpura"
          now="Now 18:04"
          ticks={['18:20', '18:35', '18:50']}
          open={{ label: 'Hub open', toggle: none }}
          tabs={[['All', 9], ['New', 2], ['Packing', 0], ['Ready', 2], ['On the way', 5]].map(([label, count], i) => ({ key: String(label), label: String(label), count: Number(count), on: i === 0, onPress: none }))}
          orders={[
            { key: 'a', big: 8, unit: 'min to leave', code: 'SD-2412', tag: { label: 'Priority', tone: 'urgent' }, lines: ['Packed, load it', 'on Garud-2'], note: '3 items, 215 g, pad 2', trip: drone(8, 25, '18:29', '18:12'), art: <BoxArt />, action: btn('Load it') },
            { key: 'b', big: 14, unit: 'min', code: 'SD-2413', tag: { label: 'New', tone: 'plain' }, lines: ['4 items, 1,420 g', 'By drone, Garud-1'], trip: drone(27 / 1.95, 29, '18:33'), action: btn('Accept'), reject: btn('Reject') },
            { key: 'c', big: 15, unit: 'min', code: 'SD-2410', tag: { label: 'Packed', tone: 'done' }, lines: ['1,180 g, on the rack', 'By drone, Garud-3'], trip: drone(14.6, 26, '18:30'), aside: { art: <DroneBack />, text: 'Garud-3 is back', time: '18:07' } },
            { key: 'd', big: 23, unit: 'min', code: 'SD-2414', tag: { label: 'New', tone: 'plain' }, lines: ['5 items, 2,954 g', 'By bike, too heavy to fly'], trip: { leave: 22.6, promised: 49.2, promisedAt: '18:54', mode: 'bike' }, action: btn('Accept'), reject: btn('Reject') },
          ]}
          riders={[
            { key: 'g1', art: 'droneLoaded', name: 'Garud-1', stops: [{ code: 'SD-2409', time: '18:06' }] },
            { key: 'kabir', art: 'walker', name: 'Kabir', stops: [{ code: 'SD-2404', time: '18:08' }] },
            { key: 'imran', art: 'bike', name: 'Imran, 3 stops', stops: [{ code: 'SD-2403', time: '18:07' }, { code: 'SD-2405', time: '18:15' }, { code: 'SD-2408', time: '18:27' }] },
          ]}
        />
      </Wide>
);

const batch = (name: string, detail: string, days: number, date: string, label: string, short: string): ExpiryRow => ({ id: name, name, detail, days, date, action: { label, short, onPress: none } });
const batches = [
  batch('Cough syrup 100 ml', 'AS0811, 2 bottles, \u20b9236', 9, '1 Mar', 'Return to distributor', 'Return'),
  batch('Antacid gel 170 ml', 'AG0747, 4 bottles, \u20b9380', 12, '4 Mar', 'Return to distributor', 'Return'),
  batch('Vitamin C 500 mg', 'VC2210, 5 strips, \u20b9125', 16, '8 Mar', 'Mark 30% off', '30% off'),
  batch('ORS sachet', 'OR1104, 12 sachets, \u20b9252', 18, '10 Mar', 'Mark 20% off', '20% off'),
  batch('Paracetamol 650 mg', 'PC2611A, 3 strips, \u20b996', 20, '12 Mar', 'Move to Satellite', 'Move'),
  batch('Cetirizine 10 mg', 'CZ0920, 8 strips, \u20b964', 35, '27 Mar', 'Move to Maninagar', 'Move'),
];
const expiryPhone = () => (
  <>
    <ExpiryPhone saved={'\u20b91,840 saved this month'} rows={batches} onAdd={none} />
    <HubTabBar active="stock" onPress={none} flush />
  </>
);

const PAGES: Record<string, Record<string, () => ReactNode>> = {
  'RH-04': {
    default: () => (
      <Wide active="orders">
        <HubQuiet
          offline={{ message: 'No connection since 15:12. New orders cannot reach this tablet.', retrying: 'Trying again by itself' }}
          title="All packed at 15:12"
          body="That is the last this tablet heard. New orders may be waiting."
          primary={btn('Try again')}
          secondary={btn('Test the sound')}
          side={[
            { title: 'When it is back', text: 'Waiting orders ring here. Everything you tapped is saved.' },
            { title: 'Can\u2019t wait?', text: 'Open the hub app on a phone with mobile data.' },
          ]}
        />
      </Wide>
    ),
  },
  'RH-05': {
    default: () => (
      <Wide active="pack">
        <HubPack
          title="Pack SD-2413"
          rows={[
            { key: 'para', art: <StripsArt />, name: 'Paracetamol 650 mg', detail: '2 strips', shelf: 'A3', ticked: true, onToggle: none },
            { key: 'ors', art: <SachetsArt />, name: 'ORS sachet', detail: '10 sachets', shelf: 'B1', ticked: true, onToggle: none },
            { key: 'syrup', art: null, name: 'Cough syrup', detail: '100 ml', shelf: 'C2', ticked: true, onToggle: none, recount: { bigArt: <SyrupArt />, count: 2 } },
            { key: 'gel', art: <GelArt />, name: 'Antacid gel 170 ml', detail: '2 bottles', shelf: 'C3', ticked: true, onToggle: none },
          ]}
          extra={<DroneReady time="4 min" note={'to leave with Garud-1.\nIt is back on its pad.'} />}
          status="Items are in. The weight is not right yet."
          packed={{ label: 'Packed, load it', ready: false, onPress: none }}
          problem={none}
          scale={{ tone: 'bad', headline: '165 g too heavy', hint: 'That is the weight of one cough syrup. Count them again.', body: <View style={{ position: 'absolute', left: 36, top: -81 }}><ScaleArt /></View>, measuredG: 1585, expectedG: 1420, toleranceG: 50, limitG: 2500 }}
          actions={{ primary: btn('Weigh again'), secondary: btn('Type weight') }}
        />
      </Wide>
    ),
  },
  'RH-06': {
    default: () => (
      <Wide active="load">
        <HubLoad
          headline="Wrong box"
          sub="Nothing took off. Garud-2 is waiting."
          wrong
          frame={<LoadBox />}
          scanned={{ label: 'You scanned', code: '2410', note: 'Flies later, with Garud-3.\nPut it back on the rack.' }}
          primary={btn('Scan again')}
          title="Load Garud-2"
          titleSub="Pad 2, 74% charged"
          leave={{ value: '2 min', note: 'to leave' }}
          art={<PadArt />}
          needs={{ label: 'Garud-2 needs', code: '2412', note: 'Look on the rack for the label that ends in 12.' }}
          secondary={btn('Type the code')}
          after="After the right box, close the latch. It checks itself and takes off."
        />
      </Wide>
    ),
  },
  'RH-07': {
    default: () => (
      <Wide active="load">
        <HubLaunched
          title="Garud-2 has left"
          sub="SD-2412 is off your hands. It flies itself."
          eta={{ label: 'Arrives', value: '18:21\u201318:29' }}
          art={<LaunchArt />}
          checks={[{ label: 'Right box', time: '18:10' }, { label: 'Latch closed', time: '18:11' }, { label: '78% charged', time: '18:12' }, { label: 'Route clear', time: '18:12' }]}
          next={{ label: 'Next to leave', code: 'SD-2413', note: '6 min, not packed yet' }}
          button={btn('Pack SD-2413')}
        />
      </Wide>
    ),
  },
  'RH-08': {
    default: () => (
      <Wide active="stock">
        <HubStock
          rows={[
            { id: 'a', name: 'Paracetamol 650 mg', detail: '4 free, shelf A3', unit: 'strips', lasts: 0.74, runsOut: 'Runs out today', restock: 45, checked: true },
            { id: 'b', name: 'Antacid gel 170 ml', detail: '2 free, shelf C3', unit: 'bottles', lasts: 1.56, runsOut: 'Runs out Sun', restock: 12, checked: true },
            { id: 'c', name: 'ORS sachet', detail: '16 free, shelf B1', unit: 'sachets', lasts: 2.33, runsOut: 'Runs out Mon', restock: 45, checked: true },
            { id: 'd', name: 'Cetirizine 10 mg', detail: '14 free, shelf A5', unit: 'strips', lasts: 2.8, runsOut: 'Runs out Mon', restock: 30, checked: false },
            { id: 'e', name: 'Insulin pen needles', detail: '10 free, shelf F2', unit: 'boxes', lasts: 3.89, runsOut: 'Runs out Tue', restock: 15, checked: false },
            { id: 'f', name: 'Cough syrup 100 ml', detail: '12 free, shelf C2', unit: 'bottles', lasts: 7.6, runsOut: '', restock: 0, checked: false },
          ]}
          query="" onQuery={none} lowOnly={false} onLowOnly={none} requests={3} onRequests={none}
          deliveryDays={2} delivery="Mon delivery" weekEnd="Sat"
          onToggle={none} onFocus={none}
          foot="Forecast from simulated sales, updated 02:04."
          onOrder={none} onClear={none} onFix={none}
          why={{ qty: 45, unit: 'strips', item: 'Paracetamol 650 mg, shelf A3', week: 38, spare: 8, free: 4, missing: 42, pack: 5, note: 'Shelf A3 runs out today. The next delivery is Monday, so there is a gap.' }}
        />
      </Wide>
    ),
  },
  'RH-09': {
    default: () => (
      <Wide active="stock">
        <HubRestock
          lines={[
            { id: 'a', name: 'Paracetamol 650 mg', note: 'Runs out today', urgent: true, qty: 45, pack: 5 },
            { id: 'b', name: 'Antacid gel 170 ml', note: 'Runs out Sun, SD-2414 needs 8', urgent: true, qty: 12, pack: 6 },
            { id: 'c', name: 'ORS sachet', note: 'Runs out Mon', urgent: false, qty: 45, pack: 5 },
          ]}
          onBack={none} onNote={none} onQty={none}
          arrives="Here on Monday" arrivesSub="22 Feb, 2 days after you send it"
          onSend={none}
          sent={[
            { id: 'RR-0039', items: 'Vitamin C 20, Cough syrup 12', when: 'Dev, Fri 19 Feb 18:10', status: 'approved' },
            { id: 'RR-0035', items: 'Insulin pen needles 20', when: 'Dev, Mon 15 Feb 11:02', status: 'received', added: '20 added\nto shelf F2' },
            { id: 'RR-0031', items: 'Vitamin C 30', when: 'Dev, Sun 14 Feb 09:40', status: 'cancelled' },
          ]}
          onReceived={none} onCancel={none}
        />
      </Wide>
    ),
  },
  'RH-10': {
    default: () => (
      <Wide active="rx">
        <HubRxQueue
          photo={<><Pic source={require('../../assets/design/rx-queue.png')} width={496} height={834} /><Placeholder left={268} top={470} /></>}
          first={{ code: 'RX-1042', sub: 'Phone ends 5108. Order SD-2416, sent 18:18.', sure: '52% sure', rest: 'of line 3. The other three read well.', onCheck: none }}
          title="3 to check"
          who="Kavya J., reg. G-12345"
          rows={[
            { id: 'RX-1041', sub: 'Phone ends 7044, sent 18:14', confidence: 71, onOpen: none, thumb: <Pic source={require('../../assets/design/rx-thumb1.png')} width={104} height={132} /> },
            { id: 'RX-1039', sub: 'Phone ends 4410, sent 18:09', blocked: true, onOpen: none, thumb: <Pic source={require('../../assets/design/rx-thumb2.png')} width={104} height={132} /> },
          ]}
          waiting={[{ id: 'RX-1038', note: 'Asked for a clearer photo at 17:52', onOpen: none }]}
          done={{ count: 14, line: 'approved today,\n1 rejected', action: 'See today\u2019s list', onPress: none }}
        />
      </Wide>
    ),
  },
  'RH-11': {
    default: () => (
      <Wide active="rx">
        <HubRxReview
          photo={
            <View>
              <Pic source={require('../../assets/design/rx-review.png')} width={500} height={834} />
              <View style={{ position: 'absolute', left: 48, top: 318, width: 404, height: 56, borderRadius: 10, borderWidth: 4, borderColor: '#0E1B2C', backgroundColor: 'rgba(255,194,77,0.4)' }} />
              <View style={{ position: 'absolute', left: 452, top: 344, width: 48, height: 4, backgroundColor: '#0E1B2C' }} />
              <Placeholder left={296} top={780} />
            </View>
          }
          tools={{ onOut: none, onIn: none, onTurn: none }}
          code="RX-1042" phone="Phone ends 5108" onBack={none}
          lines={[
            { name: 'Telmisartan 40 mg', qty: '30 tablets', confidence: 94, onEdit: none, generic: { label: 'Offer generic,', bold: 'saves 78%', on: true, onToggle: none } },
            { name: 'Paracetamol 650 mg', qty: '9 tablets', confidence: 91, onEdit: none },
            { name: 'Ambroxol 100 ml', qty: '1 bottle', confidence: 52, question: { crop: <Pic source={require('../../assets/design/rx-line.png')} width={502} height={84} />, guess: 'The AI guesses Ambroxol syrup, 1 bottle. Look, then choose.', confirm: { label: 'Ambroxol 100 ml', onPress: none }, other: none } },
            { name: 'Pantoprazole 40 mg', qty: '14 tablets', confidence: 88, onEdit: none },
          ]}
          who={<Text style={{ fontFamily: theme.fonts.bold, fontSize: 18, color: theme.colors.ink }}>Kavya J., reg. G-12345</Text>}
          status="Line 3 is still open"
          approve={{ label: 'Approve 4', disabled: true, onPress: none }}
          onAsk={none} onReject={none}
        />
      </Wide>
    ),
  },
  'S8x-05': {
    default: () => (
      <Wide active="pack">
        <HubColdPack
          title="Pack SD-2384"
          rows={[
            { key: 'pens', label: 'Insulin glargine pens, 2', name: '', detail: '', shelf: 'Fridge 1', art: null, ticked: true, onToggle: none },
            { key: 'needles', label: 'Pen needles, 1 box', name: '', detail: '', shelf: 'F2', art: null, ticked: true, onToggle: none },
            { key: 'glucose', label: '', name: 'Glucose tablets', detail: '1 bottle', shelf: 'D4', art: <TabletsArt />, ticked: false, onToggle: none },
          ]}
          trip={{ mode: 'bike', value: '27 min', note: 'by bike, 34 \u00b0C outside', warning: 'Not by drone today. Above 32 \u00b0C we do not fly cold items (team rule).' }}
          status="Still to do: glucose tablets, cold box" handOver="Hand over" problem={none}
          headline={'Use the insulated box\nwith 2 ice packs'} icePacks={2} placed={2}
          risks={[{ label: 'Normal bag', n: 18, good: false }, { label: 'This box', n: 3, good: true }]}
          note="Estimate from simulated runs, not a certification. Pharmacist rules come first."
          confirm={btn('Box packed with 2 ice packs')}
        />
      </Wide>
    ),
  },
  'S9x-08': {
    default: () => (
      <HubSosAlert
        demo id="SOS-0031" seconds={9} since="11:42:08" title="Meena asks for an AED" place="Law Garden, Ellisbridge"
        call="Someone there is calling 112. GPS is within 12 m." aed codes={['S1', 'S2']}
        take={{ ...btn('I’ve got this'), who: 'Asha, Navrangpura hub' }}
        shelf="Shelves by the front door, packed and checked this morning."
        carriers={[
          { key: 'S1', vehicle: 'drone', name: 'Garud-3, pad 1', detail: '88% charged. Lands back with more than 25%.', ready: 'Ready, gets S1' },
          { key: 'S2', vehicle: 'rider', name: 'Imran, at the bench', detail: 'Rides straight to Meena.', ready: 'Ready, gets S2' },
        ]}
        foot="Both are assigned already. The drone plans its own flight once S1 is loaded."
        map={<SosMap />}
      />
    ),
  },
  'S9x-09': {
    alert: () => (
      <View style={PHONE}>
        <PhoneSosAlert
          demo id="SOS-0031" seconds={9} title="Meena asks for an AED" place="Law Garden, Ellisbridge" call="Someone there is calling 112." aed codes={['S1', 'S2']}
          kits="Take both AEDs, S1 and S2, by the front door. Garud-3 and Imran are ready."
          take={{ ...btn('I’ve got this'), who: 'Asha' }} cannot={btn('I can’t. Ring the next person')}
        />
      </View>
    ),
    pickup: () => (
      <View style={PHONE}>
        <PhonePickup
          title="Pickup RN-0112" onBack={none} corner={btn('Problem')} note="Crutches only. No people, no rooms." tag={{ value: 'CR-07', ok: true }}
          parts={['2 crutches', '2 rubber tips', 'Bag'].map((label) => ({ label, on: true, onToggle: none }))}
          photo={<CameraPlaceholder />} code="" primary={{ ...btn('Take photo'), camera: true }}
        />
      </View>
    ),
  },
  'S9x-10': {
    default: () => (
      <Wide active="rent">
        <HubCheckIn
          title="Check in CR-07" sub="Crutches, booking RN-0112, collected today by Imran" corner={btn('Rescan')}
          before={{ label: 'Before, 9 Feb', view: <Image source={require('../../assets/design/crutch-before.jpg')} style={{ width: '100%', height: '100%' }} /> }}
          now={{ label: 'Now, 20 Feb', view: <><Image source={require('../../assets/design/crutch-now.jpg')} style={{ width: '100%', height: '100%' }} /><WearMark /></> }}
          parts={['2 of 2 crutches', '2 of 2 rubber tips', '1 of 1 bag'].map((label) => ({ label, on: true, onToggle: none }))}
          change={btn('Change the count')} result="fine" blocked={() => false} onResult={none}
          note="The tip is normal wear, so there is no charge." more="CR-07 waits for a new tip and a check by a trained person before the next rental."
          save={btn('Save and refund ₹800')}
        />
      </Wide>
    ),
  },
  'S7x-07': {
    default: () => (
      <Wide active="stock">
        <ExpiryBoard
          sub="Navrangpura hub, Sat 20 Feb" onAdd={none}
          groups={[
            { title: 'Return', rule: 'under 15 days', rows: batches.slice(0, 2) },
            { title: 'Discount', rule: 'under 30 days', rows: batches.slice(2, 4) },
            { title: 'Move', rule: 'if another hub sells it faster', rows: batches.slice(4) },
          ]}
          foot={'\u20b91,840 of stock saved from waste this month. Expired batches can never be picked.'}
        />
      </Wide>
    ),
  },
  'S7x-08': {
    list: () => <View style={PHONE}>{expiryPhone()}</View>,
    add: () => (
      <View style={PHONE}>
        {expiryPhone()}
        <BatchSheet
          onClose={none} product="Paracetamol 650 mg" change={btn('Scan another pack')} year={2027} month={10} from={{ year: 2027, month: 1 }} onYear={none} onMonth={none}
          unit="Strips" qty={50} onQty={none} batch="PC2702B" onBatch={none} save={{ label: 'Save 50 strips, Nov 2027', disabled: false, onPress: none }}
        />
      </View>
    ),
  },
  'RH-14': {
    stock: () => (
      <View style={PHONE}>
        <PhoneStock
          hero={{
            headline: 'Runs out today', urgent: true, name: 'Paracetamol 650 mg', free: '4 free on shelf A3', qty: 45, unit: 'strips', inOrder: true, onToggle: none,
            why: '38 sell in a week, 8 to spare, 4 here.\nThat is 42, and packs hold 5.', delivery: 'Mon is the next delivery.', onFix: none, art: <BinArt />,
          }}
          rows={[
            { id: 'gel', name: 'Antacid gel 170 ml', lasts: 1.554, runsOut: 'Sun', restock: 12, checked: true },
            { id: 'ors', name: 'ORS sachet', lasts: 2.333, runsOut: 'Mon', restock: 45, checked: true },
            { id: 'cet', name: 'Cetirizine 10 mg', lasts: 2.8, runsOut: 'Mon', restock: 30, checked: false },
            { id: 'ins', name: 'Insulin pen needles', lasts: 3.889, runsOut: 'Tue', restock: 15, checked: false },
          ].map((r) => ({ ...r, detail: '', unit: '' }))}
          deliveryDays={2} onSearch={none} requests={btn('Requests 3')} onToggle={none} onFocus={none} order={btn('Check the order, 3 items')}
        />
        <HubTabBar active="stock" onPress={none} flush />
      </View>
    ),
    restock: () => (
      <View style={PHONE}>
        <PhoneRestock
          onBack={none} units={102} arrives="Here on Monday" date="22 Feb" onQty={none} link={btn('Add a note')} send={btn('Send the request')}
          lines={[
            { id: 'para', name: 'Paracetamol 650 mg', runsOut: 'Runs out today', urgent: true, qty: 45, pack: 5, note: '' },
            { id: 'gel', name: 'Antacid gel 170 ml', runsOut: 'Runs out Sun', urgent: true, qty: 12, pack: 5, note: '' },
            { id: 'ors', name: 'ORS sachet', runsOut: 'Runs out Mon', urgent: false, qty: 45, pack: 5, note: '' },
          ]}
        />
      </View>
    ),
    rx: () => (
      <View style={PHONE}>
        <PhoneRx
          code="RX-1042" phone="Phone ends 5108" onBack={none} onOpenPhoto={none}
          photo={
            <View>
              <Pic source={require('../../assets/design/rx-phone.png')} width={390} height={250} />
              <View style={{ position: 'absolute', left: 35, top: 120, width: 319, height: 43, borderRadius: 12, borderWidth: 4, borderColor: theme.colors.ink, backgroundColor: 'rgba(255,197,61,0.45)' }} />
              <View style={{ position: 'absolute', left: 12, top: 214, height: 26, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: theme.colors.ink }}>
                <Text style={{ includeFontPadding: false, color: theme.colors.surface, fontFamily: theme.fonts.semibold, fontSize: 15, lineHeight: 20 }}>Placeholder picture</Text>
              </View>
            </View>
          }
          lines={[
            { name: 'Telmisartan 40 mg', qty: '30 tablets', confidence: 94, onEdit: none },
            { name: 'Paracetamol 650 mg', qty: '9 tablets', confidence: 91, onEdit: none },
            { name: 'Ambroxol 100 ml', qty: '1 bottle', confidence: 52, question: { crop: null, guess: 'The AI guesses Ambroxol syrup, 1 bottle. It is only 52% sure.', confirm: btn('Ambroxol\n100 ml'), other: none } },
            { name: 'Pantoprazole 40 mg', qty: '14 tablets', confidence: 88, onEdit: none },
          ]}
          who={<Text style={{ includeFontPadding: false, fontFamily: theme.fonts.semibold, fontSize: 16, lineHeight: 24, color: theme.colors.ink }}>Kavya J., G-12345</Text>}
          status="Line 3 is still open" approve={{ label: 'Approve 4', disabled: true, onPress: none }} onAsk={none} onReject={none}
        />
      </View>
    ),
  },
  'RH-13': {
    pack: () => (
      <View style={PHONE}>
        <PhonePack
          title="Pack SD-2413" onBack={none} leave="3 min"
          scale={{ tone: 'good', headline: 'The weight is right', body: <PhoneScaleArt />, measuredG: 1424, expectedG: 1420, toleranceG: 50, limitG: 2500 }}
          items={[
            { key: 'strips', art: <StripsS />, count: 2, label: 'strips', ticked: true, onToggle: none },
            { key: 'sachets', art: <SachetsS />, count: 10, label: 'sachets', ticked: true, onToggle: none },
            { key: 'syrup', art: <SyrupS />, count: 2, label: 'syrup', ticked: true, onToggle: none },
            { key: 'gel', art: <GelS />, count: 2, label: 'gel', ticked: true, onToggle: none },
          ]}
          status="All 4 items are in. Close the lid."
          primary={btn('Packed, load it')} link={btn('Something is wrong')}
        />
      </View>
    ),
    scan: () => (
      <View style={PHONE}>
        <PhoneLoad
          title="Load Garud-2" onBack={none} leave="2 min" frame={<CameraArt />} label="Point at label" code="2412" art={<PadSmall />}
          after="Then close the latch and step back. It takes off by itself." button={btn('Type the code')}
        />
      </View>
    ),
    launched: () => (
      <View style={PHONE}>
        <PhoneLaunched
          title="Garud-2 has left" code="SD-2412" arrives={'18:21\u201318:29'} note="It flies itself. You are done here." art={<PhoneLaunchArt />}
          next={{ label: 'Next to leave, 6 min', code: 'SD-2413', note: '4 items, 1,420 g, not packed', art: <NextBox /> }}
          primary={btn('Pack SD-2413')} link={btn('Back to orders')}
        />
      </View>
    ),
  },
  'RH-12': {
    login: () => <PhoneLogin phase="phone" value="9825012345" onText={none} canSubmit onSubmit={none} link={btn('My number does not work')} />,
    orders: () => (
      <View style={PHONE}>
        {phoneBoard()}
        <HubTabBar active="orders" onPress={none} flush />
      </View>
    ),
    reject: () => (
      <View style={PHONE}>
        {phoneBoard()}
        <PhoneReject
          title={'Why can\u2019t you fill\nSD-2414?'}
          reasons={[
            { key: 'out_of_stock', label: 'Out of stock', sub: 'Antacid gel: 8 needed, 2 free' },
            { key: 'prescription_invalid', label: 'Prescription not valid' },
            { key: 'hub_closing', label: 'Hub is closing' },
            { key: 'other', label: 'Something else' },
          ]}
          selected="out_of_stock" onSelect={none} keep={none}
          confirm={{ label: 'Reject and refund \u20b91,702', onPress: none }}
          shelf={
            <View style={{ paddingHorizontal: 16, height: 138 }}>
              <ShelfArt />
              <Text style={{ fontFamily: theme.fonts.regular, fontSize: 17, lineHeight: 24, color: theme.colors.ink, marginTop: 12 }}>Shelf C3, next delivery Mon 22 Feb</Text>
            </View>
          }
          money={
            <View style={{ flexDirection: 'row', borderTopWidth: 2, borderColor: theme.colors.ink, paddingTop: 8, height: 70 }}>
              <Text style={{ fontFamily: theme.fonts.heading, fontSize: 50, lineHeight: 58, letterSpacing: -1, color: theme.colors.ink, marginLeft: -4, width: 192 }}>{'\u20b91,702'}</Text>
              <Text style={{ flex: 1, fontFamily: theme.fonts.regular, fontSize: 17, lineHeight: 24, color: theme.colors.ink, marginTop: 4 }}>back to the customer, told now</Text>
            </View>
          }
        />
      </View>
    ),
  },
  'RH-02': { default: () => board() },
  'RH-03': {
    default: () => (
      <View style={{ flex: 1 }}>
        {board()}
        <RejectView
          title={'Why can\u2019t you fill\nSD-2414?'}
          reasons={[
            { key: 'out_of_stock', label: 'Out of stock', sub: 'Antacid gel: 8 needed, 2 free' },
            { key: 'prescription_invalid', label: 'Prescription not valid' },
            { key: 'hub_closing', label: 'Hub is closing' },
            { key: 'other', label: 'Something else', sub: 'Damaged, spilled, other' },
          ]}
          selected="out_of_stock"
          onSelect={none}
          note=""
          onNote={none}
          keep={none}
          confirm={{ label: 'Reject and refund \u20b91,702', onPress: none }}
        >
          <ShelfCount shelf="Shelf C3" free="2 free of 8" next="Next delivery Mon 22 Feb" />
          <RefundAmount amount={'\u20b91,702'} note="back, in full. We tell them now and the order closes." />
          <GoingBack title="The other 4 items" note="go back to free stock by themselves." />
        </RejectView>
      </View>
    ),
  },
  'RH-01': {
    default: () => (
      <HubLogin phase="code" phone="9825012345" code="482193" resendIn={24} busy={false} canSubmit
        onKey={none} onDelete={none} onChange={none} onResend={none} onSubmit={none} />
    ),
  },
};

export function render(id: string, state = 'default') {
  const page = PAGES[id]?.[state];
  return page ? <Screen>{page()}</Screen> : null;
}
