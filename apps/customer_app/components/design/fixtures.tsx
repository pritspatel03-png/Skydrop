import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { RxView } from './RC05';
import { CheckoutChoose, CheckoutConfirming, CheckoutDeclined, OptionRow } from './RC06';
import { scenes as rc06 } from './scenes-rc06';
import { TrackView, WhySheet, trackText } from './RC07';
import { scenes as rc07 } from './scenes-rc07';
import { CollectCode, DoorOpen, RateView } from './RC08';
import { scenes as rc08 } from './scenes-rc08';
import { Addresses, Offline, Privacy } from './RC09';
import { HoldBar, Listening, Ordering, Refusal, SmallMic, TalkPage } from './S7x01';
import { scenes as s7x01 } from './scenes-s7x01';
import { CantView, FollowFrame, OwnerHeader, SentHeader, StayBlock, Status, WaitingArt } from './S9x03';
import { scenes as s9x03 } from './scenes-s9x03';
import { RentBrowse, RentCta, RentDates, RentHeader, RentPay } from './S9x05';
import { scenes as s9x05 } from './scenes-s9x05';
import { ItemArt } from './S9x05';
import { ArrivingCard, BagArt, EntryRow, History, NowRental, PackArt, PacksArt, ProfileView, RentalRow, SosRow } from './S9x07';
import { BigCta, BookReturn, DaysHero, Extend, FaultNote, MoneyHero, MoneyRows, Outline, Paid, RentalLine, RentalScreen, Steps } from './S9x06';
import { HospitalRequest, HospitalTracking, TripMap } from './S9x04';
import { SosCallFirst, SosItems, SosPlace, SosTop } from './S9x02';
import { scenes as s9x02 } from './scenes-s9x02';
import { DemoNotice } from '../SosParts';
import { HomeView } from './S9x01';
import { scenes as s9x01 } from './scenes-s9x01';
import { CartStrip, Tabs } from '../TabBar';
import { RefillHome, RefillSettingsView } from './S8x03';
import { scenes as s8x03 } from './scenes-s8x03';
import { BatteryWaiting, KiteCart } from './S7x02';
import { scenes as s7x02 } from './scenes-s7x02';
import { scenes as rc09 } from './scenes-rc09';
import { scenes as rc05 } from './scenes-rc05';
import { Code, Phone, Welcome } from './RC01';
import { DropPoints, Unavailable } from './RC02';
import { scenes as rc02 } from './scenes-rc02';
import { NoResult, Product, Results } from './RC03';
import { CartView, type CartRow } from './RC04';

const none = () => {};
const silent = { on: false, label: 'Silent', a11y: 'Replies are silent. Turn sound on', onPress: none };

const homeSample = {
  orders: { label: 'Orders', onPress: none },
  heading: 'What do you\nneed today?',
  talk: { label: 'Talk', a11y: 'Talk to order', hint: 'Or hold and say what you need', onPress: none },
  bays: [
    { label: 'Medicines', onPress: none },
    { label: 'Prescription', onPress: none },
    { label: 'Essentials', onPress: none },
  ] as [{ label: string; onPress: () => void }, { label: string; onPress: () => void }, { label: string; onPress: () => void }],
  upload: 'Upload prescription',
  note: 'Delivery ₹25, by drone or bike. You see the time before you pay.',
};

const drawnMap = (xml: string) => (width: number, height: number) => (
  <Scene xml={xml} width={width} height={height} fit="slice" />
);

const kinds = [
  ['all', 'All'],
  ['med', 'Medicines'],
  ['aid', 'First aid'],
  ['baby', 'Baby care'],
  ['gro', 'Groceries'],
].map(([id, name]) => ({ id: id!, name: name! }));

const cartRows: CartRow[] = [
  { id: 'p', name: 'Paracetamol 650 mg', art: 'tablet-strip-15', price: '₹64', qty: 2 },
  { id: 'o', name: 'ORS', art: 'sachet', price: '₹105', qty: 5 },
  { id: 'v', name: 'Vitamin C', art: 'vitamin-tube', price: '₹25', qty: 1 },
];
const sums = (items: string): [string, string][] => [
  ['Items', items],
  ['Delivery, drone or bike', '₹25'],
];

const drawn = (xml: string, width: number, height: number) => (
  <Scene xml={xml} width={width} height={height} fit="slice" />
);
// Text stamped on the drawn sample pages.
const stamp = (label: string, left: number, top: number) => (
  <Text style={[sample.stamp, { left, top }]}>{label}</Text>
);
const rxLines = [
  ['Telmisartan 40 mg', '30 tablets'],
  ['Paracetamol 650 mg', '15 tablets'],
  ['Pantoprazole 40 mg', '14 tablets'],
  ['We can’t read this', 'Kavya will look at line 4'],
];

const payMethods = [
  {
    key: 'card',
    name: 'Card',
    sub: 'Test: 4242 4242 4242 4242',
    art: <Scene xml={rc06.card} width={76} height={51.5} />,
    on: true,
    onPress: none,
  },
  {
    key: 'demo',
    name: 'Demo payment',
    sub: 'Paid at once, works offline',
    art: <Scene xml={rc06.demoReceipt} width={44} height={61} />,
    on: false,
    onPress: none,
  },
];
const stripeNote = 'Stripe test mode. No real money moves.';

const trackSteps = [
  { label: 'Placed', at: '17:56', done: true, now: false },
  { label: 'Packed', at: '18:02', done: true, now: false },
  { label: 'In flight', at: '18:12', done: false, now: true },
  { label: 'Locker', at: 'next', done: false, now: false },
];
const trackLinks = [
  { label: 'Call the hub', onPress: none },
  { label: 'Report a problem', onPress: none },
];
function BelowStatusBar({ children }: { children: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return <View style={[sample.sheetPage, { marginTop: top }]}>{children}</View>;
}
const clock = (value: string) => <Text style={trackText.time}>{value}</Text>;

const screens: Record<string, Record<string, () => ReactElement>> = {
  'RC-01': {
    welcome: () => <Welcome onStart={none} />,
    phone: () => (
      <Phone
        countries={[{ cc: '+91', label: 'India' }]}
        country="+91"
        onCountry={none}
        phone="98765 43120"
        onPhone={none}
        canSend
        onSend={none}
        onBack={none}
        onSos={none}
      />
    ),
    code: () => (
      <Code
        code="482193"
        onCode={none}
        sentTo="98765 43120"
        devCode="482193"
        seconds={21}
        cta="Sign in"
        canSubmit
        onSubmit={none}
        onResend={none}
        onChange={none}
        onHelp={none}
      />
    ),
  },
  'RC-02': {
    'drop-points': () => (
      <DropPoints
        map={drawnMap(rc02.dropMap)}
        places={[
          {
            id: 'a',
            kind: 'locker',
            name: 'Iskcon Cross Road',
            distance: '210 m',
            lines: ['Locker, open all day, 4 doors free', '3 min walk'],
          },
          {
            id: 'b',
            kind: 'society',
            name: 'Shivalik society gate',
            distance: '90 m',
            lines: ['Guard desk, 07:00 to 22:00', '1 min walk'],
          },
          {
            id: 'c',
            kind: 'desk',
            name: 'Prahlad Nagar Garden',
            distance: '600 m',
            warning: 'Not available: no safe route',
            lines: ['A no-fly area blocks it until 21:00'],
            disabled: true,
          },
        ]}
        selected="a"
        onSelect={none}
        cta={{ label: 'Collect at Iskcon Cross Road', onPress: none }}
        onAddAddress={none}
        onBack={none}
      />
    ),
    unavailable: () => (
      <Unavailable
        map={drawnMap(rc02.unavailableMap)}
        name="Shahibaug Gate"
        reason="It is inside the airport’s no-fly zone. Drones may not fly there, so SkyDrop can’t use this locker."
        places={[
          {
            id: 'a',
            kind: 'locker',
            name: 'Subhash Bridge',
            distance: '2.0 km',
            lines: ['Locker, open all day', '6 doors free'],
          },
          {
            id: 'b',
            kind: 'society',
            name: 'Usmanpura Garden gate',
            distance: '2.8 km',
            lines: ['Guard desk, 07:00 to 22:00'],
          },
        ]}
        selected="a"
        onSelect={none}
        cta={{ label: 'Use Subhash Bridge', onPress: none }}
        note="Both are outside the zone."
        approximate
        onBack={none}
      />
    ),
  },
  'RC-03': {
    search: () => (
      <Results
        query="paracetmol"
        onQuery={none}
        kinds={kinds}
        kind="all"
        onKind={none}
        count="4 results for “paracetamol”"
        items={[
          {
            id: '1',
            name: 'Paracetamol 650 mg',
            art: 'tablet-strip-15',
            pack: '15 tablets, 20 g',
            price: '₹32',
            mrp: '₹35',
          },
          { id: '2', name: 'Paracetamol 500 mg', art: 'strip', pack: '10 tablets', price: '₹14' },
          {
            id: '3',
            name: 'Paracetamol syrup',
            art: 'syrup-carton',
            pack: '60 ml',
            price: '₹38',
            out: true,
          },
          {
            id: '4',
            name: 'Aceclofenac and paracetamol',
            art: 'prescription-page',
            pack: '10 tablets',
            price: '₹64',
            rx: true,
          },
        ]}
        onOpen={none}
        onAdd={none}
        onNotify={none}
        onPharmacist={none}
      />
    ),
    product: () => (
      <Product
        name="Paracetamol 650 mg"
        art="tablet-strip-15"
        price="₹32"
        mrp="₹35"
        rows={[
          ['In the pack', '15 tablets, 20 g'],
          ['Prescription', 'Not needed'],
          ['Most per order', '5 strips'],
          ['In stock near you', '42 strips'],
        ]}
        label="Label: for fever and pain. For how much and how often, read the leaflet or ask a pharmacist."
        qty={2}
        onQty={none}
        cta={{ label: 'Add 2, ₹64', onPress: none }}
        onPharmacist={none}
        onBack={none}
      />
    ),
    'no-result': () => (
      <NoResult
        query="thermos"
        onQuery={none}
        kinds={kinds}
        kind="all"
        onKind={none}
        onCategory={none}
      />
    ),
  },
  'RC-05': {
    needed: () => (
      <RxView
        header="Your cart"
        headerRight="3 items"
        onBack={none}
        title={'Two of these need\na prescription'}
        rows={[
          { name: 'Telmisartan 40 mg, 30', art: drawn(rc05.rowTelmi, 44, 44), rx: true },
          { name: 'Pantoprazole 40 mg, 14', art: drawn(rc05.rowPanto, 44, 44), rx: true },
          { name: 'Paracetamol 650 mg, 15', art: drawn(rc05.rowPara, 35.2, 44), rx: false },
        ]}
        art={
          <View>
            {drawn(rc05.needPhoto, 390, 286)}
            {stamp('Sample, drawn', 14, 12)}
          </View>
        }
        body="Lay the page flat and fit all four corners. A pharmacist checks it before we pack."
        primary={{ label: 'Take a photo', icon: 'camera', onPress: none }}
        secondary={[{ label: 'Choose a file', onPress: none }]}
        note="JPG, PNG or PDF, up to 5 MB"
      />
    ),
    reading: () => (
      <RxView
        dark
        header="Your prescription"
        onBack={none}
        art={drawn(rc05.readingPage, 322, 430)}
        overlay={
          <View style={{ width: 390, height: 520 }}>
            {drawn(rc05.readingLine, 390, 520)}
            {stamp('Sample, drawn', 46, 474)}
          </View>
        }
        title="Reading line 2"
        sub="This takes about 10 seconds. The app only reads. Kavya, a pharmacist, checks every line."
        status="Photo sent, 1.2 MB"
        secondary={[{ label: 'Use another photo', onPress: none }]}
      />
    ),
    read: () => (
      <RxView
        header="Your prescription"
        onBack={none}
        title="We read 3 of 4 lines"
        sub="Kavya, a pharmacist, checks them now. This usually takes 5 minutes."
        art={
          <View style={sample.page}>
            {drawn(rc05.readPage, 390, 416)}
            <View style={sample.fill}>{drawn(rc05.readLines, 390, 416)}</View>
            {rxLines.map(([name, qty], i) => (
              <View key={name} style={[sample.line, { top: 22 + i * 100 }]}>
                <Text style={[sample.lineName, i === 3 && sample.unread]}>{name}</Text>
                <Text style={sample.lineQty}>{qty}</Text>
              </View>
            ))}
            {stamp('Sample, drawn', 8, 8)}
          </View>
        }
        body={
          'Nothing is packed before Kavya says yes. We don’t give medical advice. Ask Kavya about doses.'
        }
        secondary={[{ label: 'Ask Kavya', icon: 'chat', onPress: none }]}
        note="You can close the app. We send a message when it is checked."
      />
    ),
    approved: () => (
      <RxView
        hero={drawn(rc05.counter, 390, 214)}
        onBack={none}
        title="Kavya approved 3 medicines"
        sub="Line 4 is crossed out on your page, so it is not in the order."
        offers={[
          {
            key: 't',
            title: 'Telmisartan 40 mg, 30 tablets',
            hint: 'Same salt and strength. Kavya approved both, you choose.',
            choices: [
              {
                key: 'g',
                label: 'Generic',
                price: '₹41',
                share: 41 / 186,
                on: true,
                onPress: none,
              },
              {
                key: 'b',
                label: 'The brand on your page',
                price: '₹186',
                share: 1,
                on: false,
                onPress: none,
              },
            ],
          },
        ]}
        items={[
          ['Paracetamol 650 mg, 15', '₹32'],
          ['Pantoprazole 40 mg, 14', '₹98'],
        ]}
        total={{ value: '₹171', saving: '₹145 less than with the brand' }}
        primary={{ label: 'Add to cart, ₹171', onPress: none }}
        link={{ label: 'Ask Kavya a question', onPress: none }}
      />
    ),
    'need-info': () => (
      <RxView
        header="Your prescription"
        onBack={none}
        title="The bottom of the page is missing"
        art={
          <View style={sample.table}>
            {drawn(rc05.missingPage, 390, 354)}
            <Text style={sample.missing}>{'Date and signature\ngo here'}</Text>
            {stamp('Sample, drawn', 10, 10)}
          </View>
        }
        quote={{
          avatar: drawn(rc05.pharmacist, 56, 56),
          text: '“I can read the medicines, but not the date or who signed. Please send the whole page.”',
          by: 'Kavya J., pharmacist',
        }}
        primary={{ label: 'Take the photo again', icon: 'camera', onPress: none }}
        secondary={[
          { label: 'Choose a file', onPress: none },
          { label: 'Ask Kavya', onPress: none },
        ]}
        note="Your other items stay in the cart."
      />
    ),
  },
  'RC-06': {
    choose: () => (
      <CheckoutChoose
        title="Checkout"
        banner={stripeNote}
        onBack={none}
        total="₹219"
        rows={[
          ['Paracetamol 650 mg, 2 strips', '₹64'],
          ['ORS, 5 sachets', '₹105'],
          ['Vitamin C, 1 tube', '₹25'],
        ]}
        delivery={['Delivery, drone or bike', '₹25']}
        place={{
          art: <Scene xml={rc06.locker} width={54} height={60} />,
          name: 'Iskcon Cross Road locker',
          mode: <Text style={sample.drone}>By drone</Text>,
          time: '18:13–18:22',
        }}
        onChange={none}
        methods={payMethods}
        options={
          <View style={sample.option}>
            <OptionRow icon="note" label="Add a note for the hub" onPress={none} />
          </View>
        }
        cta={{ label: 'Pay ₹219', onPress: none }}
        footnote={'If we can’t send it, you get all ₹219 back.'}
      />
    ),
    confirming: () => (
      <CheckoutConfirming
        title="Payment"
        amount="₹219"
        banner={stripeNote}
        onBack={none}
        heading="Waiting for the last yes"
        sub="Your card was accepted. We wait for Stripe to confirm it, for 30 seconds at most."
        steps={[
          { label: 'Order SD-2412 saved', value: '17:56', done: true },
          { label: 'Card accepted', value: '17:56', done: true },
          { label: 'Payment confirmed', value: 'Waiting', done: false },
        ]}
        help={{
          title: 'If it isn’t confirmed',
          body: 'Nothing is packed. If your bank took ₹219, you get ₹219 back.',
        }}
        footnote="You can leave this page. The order stays saved."
      />
    ),
    declined: () => (
      <CheckoutDeclined
        title="Payment"
        amount="₹219"
        banner={stripeNote}
        onBack={none}
        heading="Your bank said no"
        sub="No money was taken, so there is nothing to refund. The hub has not seen this order yet."
        saved={{ title: 'Saved until 18:11', body: 'SD-2412 is cancelled after that, at no cost.' }}
        primary={{ label: 'Try the card again, ₹219', onPress: none }}
        secondary={{ label: 'Use another card', onPress: none }}
        link={{ label: 'Use demo payment', onPress: none }}
        footnote="Same result again? Your bank can tell you why."
      />
    ),
  },
  'RC-07': {
    drone: () => (
      <TrackView
        map={drawn(rc07.droneMap, 390, 392)}
        orderNumber="SD-2412"
        onBack={none}
        time={clock('18:21–18:29')}
        onWhy={none}
        heading="Garud-2 is flying itself to you"
        sub="55 m up, 69% battery, seen 2 s ago"
        muted
        steps={trackSteps}
        place={{
          art: <Scene xml={rc07.locker} width={50} height={55.5} />,
          name: 'Iskcon Cross Road, door B3',
          sub: '3 min walk from home',
        }}
        primary={{ label: 'See my code', onPress: none }}
        links={trackLinks}
      />
    ),
    'around-zone': () => (
      <TrackView
        map={drawn(rc07.aroundMap, 390, 392)}
        orderNumber="SD-2412"
        onBack={none}
        time={clock('18:21–18:29')}
        onWhy={none}
        heading="Going round a no-fly area"
        sub="The drone planned this itself. It is 290 m further, about 20 seconds, so your time stays the same."
        steps={trackSteps}
        note="Approximate. Verify on Digital Sky."
        primary={{ label: 'See my code', onPress: none }}
        links={trackLinks}
      />
    ),
    bike: () => (
      <TrackView
        map={drawn(rc07.bikeMap, 390, 392)}
        orderNumber="SD-2412"
        onBack={none}
        time={clock('18:36–18:44')}
        onWhy={none}
        vehicleArt={
          <View style={sample.rider}>
            <Scene xml={rc07.rider} width={72} height={74.3} />
          </View>
        }
        heading="Imran is bringing it by bike"
        sub="Wind stopped the drones at 18:05. The price stays ₹219."
        code={{
          label: 'Your code',
          value: '4821',
          hint: 'Meet Imran at the locker. Say the code when you have the parcel.',
        }}
        primary={{ label: 'Call Imran', icon: 'call', onPress: none }}
        links={trackLinks}
      />
    ),
    'why-changed': () => (
      <BelowStatusBar>
        {drawn(rc07.whyMap, 390, 392)}
        <View style={sample.scrim} />
        <View style={sample.sheetWrap}>
          <WhySheet
            title={'We wait 8 minutes\nfor a charged drone'}
            graph={drawn(rc07.whyGraph, 390, 200)}
            rows={[
              { name: 'Packed', sub: 'At the hub, on the pad', value: '18:02' },
              {
                name: 'Waiting for charge',
                sub: 'Garud-2 leaves by itself at 78%',
                value: '8 min',
                now: true,
              },
              { name: 'Flight', sub: '5.5 km from Navrangpura', value: '7–12 min' },
              { name: 'Drop and lock', sub: 'Into door B3', value: '2–5 min' },
            ]}
            note="8 of 10 orders arrive inside the range we show."
            primary={{ label: 'Keep the drone', onPress: none }}
            secondary={{ label: 'Switch to a bike, 18:36–18:44', onPress: none }}
            footnote="Same price, ₹219"
          />
        </View>
      </BelowStatusBar>
    ),
  },
  'RC-08': {
    arrived: () => (
      <CollectCode
        onBack={none}
        art={drawn(rc08.arrived, 390, 340)}
        title="It’s in door B3"
        sub="Dropped at 18:25. Stay 5 m back until the drone has gone."
        code={{
          label: 'Type this code',
          digits: '4821',
          hint: 'or show the square\nto the locker',
          square: <Scene xml={rc08.sampleQr} width={156} height={156} />,
        }}
        until={{
          title: 'Works until 19:25',
          body: 'After that a rider takes it back to the hub and we call you.',
        }}
        action={{ label: 'The door won’t open', onPress: none }}
      />
    ),
    open: () => (
      <DoorOpen
        onBack={none}
        art={drawn(rc08.open, 390, 330)}
        title="Door B3 is open"
        sub="Take the parcel, then push the door shut."
        listTitle="Inside"
        items={[
          {
            art: <Scene xml={rc08.strip} width={40} height={50} />,
            name: 'Paracetamol 650 mg',
            qty: '2 strips',
          },
          {
            art: <Scene xml={rc08.sachet} width={50} height={50} />,
            name: 'ORS',
            qty: '5 sachets',
          },
          {
            art: <Scene xml={rc08.tube} width={35} height={50} />,
            name: 'Vitamin C',
            qty: '1 tube',
          },
        ]}
        primary={{ label: 'I have my parcel', onPress: none }}
        secondary={{ label: 'Something is wrong', onPress: none }}
        note="The door locks itself when you push it."
      />
    ),
    rate: () => (
      <RateView
        title="How did it go?"
        sub="SD-2412 took 29 minutes, from 17:56 to 18:25, by drone."
        stars={4}
        onStars={none}
        starsText="4 of 5, good"
        tags={[
          { label: 'On time', on: true },
          { label: 'Easy to collect', on: true },
          { label: 'Well packed', on: false },
          { label: 'Clear messages', on: false },
        ]}
        field="Add a few words, if you like"
        primary={{ label: 'Send 4 stars', onPress: none }}
        secondary={{ label: 'Not now', onPress: none }}
      />
    ),
  },
  'S7x-01': {
    listening: () => (
      <TalkPage onBack={none} sound={silent}>
        <Listening
          title={'Tell me what\nyou need'}
          hint="Try “my dad’s BP tablets, same as last month”."
          wave={<Scene xml={s7x01.wave} width={390} height={300} />}
          status="Listening"
          time="0:04"
          mic={
            <View style={sample.bigMic}>
              <Icon name="mic" size={32} />
            </View>
          }
          action="Let go to send"
          note={'Up to 30 seconds. The recording is deleted\nonce it becomes text.'}
          links={[
            { label: 'Tap instead of hold', onPress: none },
            { label: 'Type instead', onPress: none },
          ]}
        />
      </TalkPage>
    ),
    'cart-filled': () => (
      <TalkPage onBack={none} sound={silent}>
        <Ordering
          said={[
            { me: true, text: '“my dad’s BP tablets, same as last month”' },
            { me: false, text: 'Added the same strip as your order on 25\u00a0Jan.' },
            { me: true, strong: true, text: '“and 2 packs of ORS”' },
          ]}
          reply={'Two packs added.\nAnything else?'}
          bar={<HoldBar label="Hold to add more" mic={<SmallMic label="Hold to talk" />} />}
          listTitle="Your order"
          items={[
            { id: 't', art: <Scene xml={s7x01.rowTelmi} width={64} height={64} />, name: 'Telmisartan 40 mg', sub: '30 tablets. Uses your\napproved prescription', price: '₹41' },
            { id: 'o', art: <Scene xml={s7x01.rowOrs} width={64} height={64} />, name: 'ORS sachets', sub: '2 packs, 10 sachets', price: '₹210', undo: none },
          ]}
          totalLabel="Items"
          total="₹251"
          totalNote="Delivery is added in your cart. You pay there."
          cta={{ label: 'View cart, ₹251', onPress: none }}
        />
      </TalkPage>
    ),
    refusal: () => (
      <TalkPage onBack={none} sound={silent}>
        <Refusal
          said="“can I take 2 of these if my headache is bad?”"
          title={'That’s one for\na pharmacist'}
          body={'I can’t advise on doses or symptoms.\nKavya can.'}
          pharmacist={{ name: 'Kavya J., pharmacist', sub: 'Usually replies in 5 min' }}
          ask={{ label: 'Ask Kavya', onPress: none }}
          kept={{
            art: (
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Scene xml={s7x01.keptTelmi} width={40} height={40} />
                <Scene xml={s7x01.keptOrs} width={40} height={40} />
              </View>
            ),
            text: '2 items kept in your order',
            view: { label: 'View', onPress: none },
          }}
          bar={<HoldBar label="Hold to add more" mic={<SmallMic label="Hold to talk" />} />}
        />
      </TalkPage>
    ),
  },
  'S7x-02': {
    'battery-wait': () => (
      <BatteryWaiting
        onBack={none}
        title="Order SD-2412"
        arrives="Arrives"
        window="18:21–18:29"
        sub="With about 8 min waiting for a charged drone"
        art={
          <View>
            <Scene xml={s7x02.charging} width={390} height={304} />
            <Text style={[sample.artLabel, { left: 20, top: 14 }]}>Garud-2 is charging</Text>
            <Text style={[sample.artLabel, { left: 283, top: 128, width: 110, textAlign: 'center' }]}>Your home</Text>
          </View>
        }
        battery={62}
        needed={78}
        charged="62% charged"
        leaves="Leaves at 78%, about 18:12"
        note="Drones only take trips they can finish with 20% battery left."
        bikeArt={<Scene xml={s7x02.bike} width={92} height={73.274} />}
        bikeLabel="Bike would take"
        bikeValue="32–40 min"
        action={{ label: 'Switch to bike', onPress: none }}
      />
    ),
    'kite-season': () => (
      <KiteCart
        onBack={none}
        title="Your cart"
        date="Thu 14 Jan"
        headline={'Drones rest until\n19:30'}
        body={'Kite strings can bring a drone down. Until 17\u00a0Jan they fly only before 07:00 and after 19:30.'}
        rail={<Scene xml={s7x02.rail} width={350} height={150} />}
        now={{ label: 'Now 17:16', left: 165.8 }}
        hours={[
          { label: '00', left: 0 },
          { label: '07:00', left: 84, strong: true },
          { label: '19:30', left: 262.4, strong: true },
          { label: '24', left: 332 },
        ]}
        options={[
          { key: 'bike', art: <Scene xml={s7x02.bikeRow} width={78} height={62.124} />, name: 'Bike now', value: '28–36 min', on: true, onPress: none },
          { key: 'drone', art: <Scene xml={s7x02.droneRow} width={78} height={54.6} />, name: 'Drone tonight', value: '19:34–19:42', on: false, onPress: none },
        ]}
        rows={[
          { art: <Scene xml={s7x02.para} width={44} height={44} />, name: 'Paracetamol 650 mg, 2 strips', price: '₹64' },
          { art: <Scene xml={s7x02.ors} width={44} height={44} />, name: 'ORS, 5 sachets', price: '₹105' },
          { name: 'Delivery', price: '₹25' },
        ]}
        cta={{ label: 'Go to payment, ₹194', onPress: none }}
      />
    ),
  },
  'S8x-03': {
    'home-card': () => (
      <RefillHome
        place="Home, Satellite"
        initial="M"
        onPlace={none}
        onProfile={none}
        greeting="Good morning, Meena"
        headline={'Telmisartan\nmay run out in\nabout 4 days'}
        art={<Scene xml={s8x03.strips} width={196} height={196} />}
        timeline={<Scene xml={s8x03.timeline} width={390} height={70} />}
        marks={[
          { text: '25 Jan\nlast order', left: 20, width: 90 },
          { text: '20 Feb\ntoday', left: 205.8, width: 100, tone: 'today' },
          { text: '22–26\nFeb', left: 312.2, width: 60, tone: 'end' },
        ]}
        detail="Telmisartan 40 mg, ordered about every 30 days. Your prescription is valid until 31 Mar."
        reorder={{ label: 'Reorder, ₹41', onPress: none }}
        notNow={{ label: 'Not now', onPress: none }}
        advice="Only a reminder. Your doctor or pharmacist decides doses and changes."
        search={{ label: 'Search medicines, essentials', onPress: none }}
        tiles={['Medicines', 'Upload prescription', 'Daily essentials', 'Talk to order'].map((label) => ({ label, onPress: none }))}
      />
    ),
    settings: () => (
      <RefillSettingsView
        onBack={none}
        title="Refill reminders"
        saved="Saved"
        heading={'A nudge before a regular\nmedicine runs out'}
        sub="Off until you choose. Dots are your past orders."
        today={
          <View pointerEvents="none">
            <View style={sample.todayLine}>
              <Scene xml={s8x03.today} width={390} height={440} />
            </View>
            <Text style={sample.todayText}>Today</Text>
          </View>
        }
        rows={[
          { id: 't', name: 'Telmisartan 40 mg', about: 'Every 30 days, next about 24 Feb', on: true, onToggle: none, history: <Scene xml={s8x03.telmi} width={390} height={40} /> },
          { id: 'm', name: 'Metformin 500 mg', about: 'Every 30 days, next about 2 Mar', on: true, onToggle: none, history: <Scene xml={s8x03.metformin} width={390} height={40} /> },
          { id: 'v', name: 'Vitamin D3', about: 'Not regular enough to predict', on: false, disabled: true, onToggle: none, history: <Scene xml={s8x03.vitamin} width={390} height={40} /> },
        ]}
        months={
          <View style={{ height: 40 }}>
            {[['Dec', 38], ['Jan', 135], ['Feb', 232], ['Mar', 320]].map(([m, x]) => (
              <Text key={m} style={[sample.month, { left: x as number }]}>{m}</Text>
            ))}
          </View>
        }
        daysTitle="Remind me"
        days={[
          { label: '3 days before', on: false, onPress: none },
          { label: '5 days before', on: true, onPress: none },
        ]}
        note="We only use your own order dates. Turn a reminder off and its history is deleted within 30 days. Doses are for your doctor or pharmacist."
        switchLabel={(n) => `Remind me about ${n}`}
      />
    ),
  },
  'S9x-01': {
    'live-order': () => (
      <View style={{ flex: 1 }}>
        <HomeView
          {...homeSample}
          place={{ label: 'Home, Satellite', onPress: none }}
          live={{
            title: 'Order SD-2412 arrives',
            window: '18:21–18:29',
            art: <Scene xml={s9x01.hero} width={390} height={304} />,
            status: 'Waiting for charge',
            line: 'Garud-2 leaves by itself at 78%',
            follow: { label: 'Follow', a11y: 'Follow order SD-2412', onPress: none },
          }}
          search={{ placeholder: 'Search medicines', button: 'Search', onPress: none }}
        />
        <CartStrip
          art={
            <View style={{ flexDirection: 'row' }}>
              <Scene xml={s9x01.cartTelmi} width={44} height={44} />
              <View style={{ marginLeft: -10 }}>
                <Scene xml={s9x01.cartOrs} width={44} height={44} />
              </View>
            </View>
          }
          items="2 items, ₹251"
          total="₹251"
          view="View cart"
          onPress={none}
        />
        <Tabs active="home" width={390} bottom={0} onPress={none} />
      </View>
    ),
    'new-user': () => (
      <View style={{ flex: 1 }}>
        <HomeView
          {...homeSample}
          place={{ label: 'Add your address', onPress: none }}
          search={{ placeholder: 'Medicine or item name', button: 'Search', onPress: none }}
        />
        <Tabs active="home" width={390} bottom={0} onPress={none} />
      </View>
    ),
  },
  'S9x-02': {
    'call-first': () => (
      <SosShell>
        <SosCallFirst
          title="Call 112 first"
          sub="SkyDrop is not an ambulance. We only bring things."
          call={{ label: 'Call 112', onPress: none }}
          demoNote="Demo: opens a practice screen, never dials."
          then="Then tell us"
          answers={['I’ve called', 'Someone is calling', 'I can’t call'].map((label) => ({ label, onPress: none }))}
          hospital={{ label: 'Hospital staff', onPress: none }}
          number={{ label: 'Number for India', change: 'Change', onPress: none }}
        />
      </SosShell>
    ),
    'choose-item': () => (
      <SosShell>
        <SosItems
          top={<SosTop back={{ label: 'Back', onPress: none }} call={{ label: 'Call 112', onPress: none }} />}
          title="What do you need?"
          items={[
            { id: 'aed', name: 'AED', sub: 'Heart defibrillator', label: 'AED', onPress: none },
            { id: 'kit', name: 'First-aid kit', sub: 'Dressings, bandages, gloves, tape', label: 'First-aid kit', onPress: none },
            { id: 'blanket', name: 'Foil blanket', sub: 'Thin metal-coated sheet', label: 'Foil blanket', onPress: none },
            { id: 'shield', name: 'CPR face shield', sub: 'Small plastic barrier', label: 'CPR face shield', onPress: none },
          ]}
          free={'Free. No payment, no prescription.\nWe can’t bring medicines here.'}
        />
      </SosShell>
    ),
    'confirm-place': () => (
      <SosShell>
        <SosPlace
          top={<SosTop back={{ label: 'Back', onPress: none }} call={{ label: 'Call 112', onPress: none }} />}
          title="Bring it here?"
          map={<Scene xml={s9x02.map} width={390} height={268} />}
          place="Law Garden, Ellisbridge"
          accuracy="Your phone is accurate to 12 m"
          elsewhere={{ label: 'I’m somewhere else', onPress: none }}
          item={{ art: <Scene xml={s9x02.aedSmall} width={70} height={65.53} />, name: 'AED', change: 'Change', onPress: none }}
          send={{ label: 'Send request', onPress: none }}
        />
      </SosShell>
    ),
  },
  'S9x-03': {
    waiting: () => (
      <SosShell bare>
        <FollowFrame other={act('Other tabs')} cancel={act('Cancel request')} call={act('Call 112')} hub={act('Call hub')}>
          <SentHeader title="Request sent" sub={'AED to Law Garden, Ellisbridge.\nSent 11:42:08.'} />
          <WaitingArt you="You" hub="Navrangpura hub" />
          <Status first="Nobody at SkyDrop has confirmed yet." />
          <StayBlock stay={'Stay on the phone with 112.\nDo what they tell you.'} alone="Don’t leave the person alone." note={'We can’t promise when it will arrive.\nDon’t wait for it.'} />
        </FollowFrame>
      </SosShell>
    ),
    'on-the-way': () => (
      <SosShell bare>
        <FollowFrame other={act('Other tabs')} cancel={act('Cancel request')} call={act('Call 112')} hub={act('Call hub')}>
          <OwnerHeader title="Asha is following this" since="Navrangpura hub, since 11:42" updated="Updated 5 seconds ago" />
          <Scene xml={s9x03.map} width={390} height={300} />
          <Status strong first="Imran is riding to you." second="The drone takes a second AED to the east gate, only useful if someone else can fetch it." />
          <StayBlock stay={'Stay on the phone with 112.\nDo what they tell you.'} alone="Don’t leave the person alone." tight note="Don’t wait for us. We can’t promise a time." />
        </FollowFrame>
      </SosShell>
    ),
    'cant-bring': () => (
      <SosShell>
        <CantView
          title={'We can’t\nbring this'}
          stay={'Stay with 112.\nDo what they tell you.'}
          item={{ name: 'First-aid kit', you: 'You, Bopal', held: 'Held' }}
          why="The weather has stopped drones. No rider is free near Bopal."
          closed="SOS-0032, today 11:58. This request is closed."
          call={act('Call 112')}
          hub={act('Call hub')}
          other={act('Other item')}
        />
      </SosShell>
    ),
  },
  'S9x-04': {
    request: () => (
      <SosShell>
        <HospitalRequest
          name="Riverside Hospital"
          verified=", verified"
          call={act('Call 112')}
          parts={[
            { text: 'Bring' }, { text: '2 units of red cells', onPress: none }, { lead: 'in a', text: 'cold box', onPress: none },
            { text: 'from' }, { text: 'the blood bank', onPress: none }, { lead: 'to', text: 'Lakeview Hospital,', onPress: none },
            { text: 'operating theatre 2.', onPress: none }, { text: 'Hand' }, { lead: 'to', text: 'Dr. N. Rao.', onPress: none },
          ]}
          from="Riverside"
          to="Lakeview"
          estimate={{ label: 'Estimate if sent now', value: '12:21–12:26' }}
          reference={{ label: 'Your reference', value: 'RH-5521', edit: 'Edit', onEdit: none }}
          send={{ label: 'Send request', onPress: none }}
        />
      </SosShell>
    ),
    tracking: () => (
      <SosShell bare>
        <HospitalTracking
          other={act('Other tabs')}
          cancel={act('Cancel request')}
          label="Estimate, may change"
          estimate="12:21–12:26"
          carrying="2 units of red cells, cold box, RH-5521"
          map={<TripMap from="Riverside, blood bank" handed="Handed over" drone="Garud-5" carries="has the box" rider="Farid" to="Lakeview, theatre 2" signs="Dr. N. Rao signs with a code" />}
          follows="Farid follows by road. If the drone has to land, Farid takes the box."
          owner="Karan at Navrangpura hub follows this. Updated 4 seconds ago."
          calls={[act('Call hub'), act('Call Dr. Rao')]}
        />
      </SosShell>
    ),
  },
  'S9x-05': {
    browse: () => (
      <RentShell>
        <RentBrowse
          title="Rent"
          search={{ label: 'Search rentals', onPress: none }}
          tabs={['All', 'Health', 'Study and tech', 'Tools', 'Trips'].map((label, i) => ({ key: label, label, on: i === 0, onPress: none }))}
          tiles={[
            ['tent2', 'Two-person tent', '₹450', '₹100'], ['crutches', 'Crutches', '₹200', '₹50'], ['bp', 'BP monitor', '₹150', '₹40'],
            ['calculator', 'Calculator', '₹80', '₹20'], ['projector', 'Projector', '₹1,200', '₹300'], ['toolkit', 'Hand-tool kit', '₹200', '₹50'],
          ].map(([id, name, week, day]) => ({ id: id!, name: name!, week: `${week} a week`, day: `${day} a day`, label: name!, onPress: none }))}
          minimum="₹99 minimum, plus a deposit you get back"
        />
      </RentShell>
    ),
    dates: () => (
      <RentShell>
        <RentDates
          header={<RentHeader back={{ label: 'Back', onPress: none }} title="Two-person tent" />}
          art={<Scene xml={s9x05.tentSmall} width={128} height={101.6} />}
          title={'Fri 26 Feb\nto Fri 5 Mar'}
          sub="7 days, back by 20:00"
          calendar={{
            start: '2027-02-15', from: '2027-02-26', to: '2027-03-05', today: '2027-02-20', todayLabel: 'Today',
            weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            taken: [{ from: '2027-03-10', to: '2027-03-14' }],
            takenLabel: () => 'Taken, 10 to 14 Mar', dayLabel: (d) => d, onPick: none,
          }}
          quick={[{ label: '3 days, ₹300', on: false, onPress: none }, { label: '1 week, ₹450', on: true, onPress: none }]}
          about="A rider brings it, dry and checked, with poles, pegs and bag. Deposit ₹1,800, refunded after a check."
          cta={{ label: 'Continue, rent ₹450', onPress: none }}
        />
      </RentShell>
    ),
    checkout: () => (
      <RentShell>
        <RentPay
          header={<RentHeader back={{ label: 'Back', onPress: none }} title="Checkout" />}
          art={<Scene xml={s9x05.tentPay} width={134} height={106.4} />}
          payLabel="Pay today"
          payToday="₹2,308"
          split={{ cost: 508, back: 1800 }}
          cost={{ label: 'Rental cost', value: '₹508' }}
          back={{ label: 'You get back', value: '₹1,800' }}
          lines={[
            { label: 'Rent, Fri 26 Feb to Fri 5 Mar', value: '₹450' }, { label: 'A rider brings it', value: '₹29' },
            { label: 'A rider collects it', value: '₹29' }, { label: 'Deposit', value: '₹1,800' },
          ]}
          depositTitle="Your deposit"
          deposit="We check the tent, then refund ₹1,800, within 24 hours if all is fine. Normal wear is free."
          late="Late: ₹100 a day after noon the next day, for 5 days at most. Late and damage charges together never pass the deposit."
          cancel="Free to cancel until it leaves the hub. If you return early, the rent stays the same."
        >
          <RentCta label="Pay ₹2,308" onPress={none} />
        </RentPay>
      </RentShell>
    ),
  },
  'S9x-06': {
    'in-use': () => (
      <RentShell>
        <RentalScreen back={act('Back')} title="Rental RN-0115" link={act('Get help')}>
          <DaysHero itemId="crutches" name="Crutches" days={3} label="days left" backBy={'Back by Tue 23 Feb,\n20:00'} />
          <RentalLine past={4} left={3} came={'Tue 16\ncame'} today={'Sat 20\ntoday'} back={'Tue 23\nback'} />
          <Extend title="Need them longer?" to="3 more days, to Fri 26 Feb" note="Pay now, same deposit" button="Add, ₹150" label="Extend by 3 days for ₹150" onPress={none} />
          <Paid paid="You paid ₹1,058" back="₹800 comes back" />
          <FaultNote>Rubber tip loose, or something wrong? Stop using them and tell us. A swap is free.</FaultNote>
          <BigCta label="Book return" onPress={none} />
        </RentalScreen>
      </RentShell>
    ),
    'book-return': () => (
      <RentShell>
        <RentalScreen back={act('Back')} title="Book return">
          <BookReturn
            title={'Collect them\nTue 23 Feb, 17:00–19:00'}
            days={['Sun 21', 'Mon 22', 'Tue 23'].map((label, i) => ({ key: label, label, on: i === 2, onPress: none }))}
            slots={[
              { from: 9, to: 11, label: 'Full', full: true, a11y: '9:00 to 11:00, full' },
              { from: 11, to: 13, label: '11–13', a11y: '11:00 to 13:00' },
              { from: 13, to: 15, label: '13–15', a11y: '13:00 to 15:00' },
              { from: 17, to: 19, label: '17–19', a11y: '17:00 to 19:00' },
            ]}
            chosen={17}
            onSlot={none}
            due="Due back at 20:00. If our rider misses the slot, you pay no late fee."
            readyTitle="Have these ready"
            ready={['2 crutches, with rubber tips', 'The bag they came in', 'Your phone, for the code']}
            itemId="crutches"
            tag="The rider checks the tag and takes one photo at the door. Then you say your 4-digit code."
            cta={{ label: 'Book this pickup', onPress: none }}
          />
        </RentalScreen>
      </RentShell>
    ),
    'money-back': () => (
      <RentShell>
        <RentalScreen back={act('Back')} title="BP monitor" link={act('Receipt')}>
          <MoneyHero amount="₹800" title="is on its way back" note="Your bank decides when you see it." itemId="bp" />
          <Steps steps={[
            { title: 'Received', at: 'Wed 17 Feb, 17:20', note: 'Collected at your door' },
            { title: 'Checked, all fine', at: 'Thu 18 Feb, 10:05', note: 'Cuff, hose and screen' },
            { title: '₹800 refund sent', at: 'Thu 18 Feb, 10:06', note: 'To the card you paid with' },
          ]} />
          <MoneyRows
            rows={[{ label: 'You paid', value: '₹1,008' }, { label: 'Rental cost, 10 to 17 Feb', value: '₹208' }, { label: 'Late or damage charges', value: 'None' }]}
            total={{ label: 'Back to you', value: '₹800' }}
          />
          <Outline label="Rent it again" onPress={none} />
        </RentalScreen>
      </RentShell>
    ),
  },
  'S9x-07': {
    profile: () => (
      <PlainShell tab="profile">
        <ProfileView
          name="Meena"
          phone="Phone ends 3120"
          now={<NowRental art={<ItemArt id="crutches" width={84} />} title="Crutches, 3 days left" backBy="Back by Tue 23 Feb, 20:00" done={4 / 7} onPress={none} />}
          rows={[
            { label: 'Orders', art: <BagArt />, value: '1 arriving', live: true, onPress: none },
            { label: 'Addresses', icon: 'home', value: 'Home, Satellite', onPress: none },
            { label: 'Prescriptions', art: <PackArt />, value: '1 valid to 31 Mar', onPress: none },
            { label: 'Refill reminders', icon: 'bell', value: '2 on', onPress: none },
            { label: 'Emergency contact', icon: 'profile', value: 'Not added', onPress: none },
            { label: 'Privacy', icon: 'lock', onPress: none },
          ]}
          note="SOS places and phone numbers are removed after 30 days."
          signOut={act('Sign out')}
        />
      </PlainShell>
    ),
    orders: () => (
      <PlainShell tab="profile">
        <History
          back={act('Back')}
          title="Orders and rentals"
          tabs={['All', 'Deliveries', 'Rentals', 'SOS'].map((label, i) => ({ key: label, label, on: i === 0, onPress: none }))}
          more={act('Older than two months')}
        >
          <ArrivingCard label="Arrives" big="18:21–18:29" note="SD-2412, waiting for charge at the hub" />
          <RentalRow art={<ItemArt id="crutches" width={62} />} name="Crutches" sub="RN-0115, back Tue 23 Feb, 20:00" left="3 days left" done={4 / 7} onPress={none} />
          <SosRow name="SOS, AED" sub={'Law Garden, today 11:42. Closed.\nDemonstration. No help was sent.'} />
          <EntryRow tall art={<ItemArt id="bp" width={60} />} name="BP monitor" sub="10 to 17 Feb. ₹800 came back." price="₹208" />
          <EntryRow art={<PacksArt />} name="Telmisartan 40 mg" sub="25 Jan, by bike" price="₹66" />
          <EntryRow art={<PacksArt />} name="Telmisartan 40 mg" sub="26 Dec, by drone" price="₹66" />
        </History>
      </PlainShell>
    ),
  },
  'RC-09': {
    'saved-addresses': () => (
      <Addresses
        title="Addresses"
        count="3 of 10"
        heading={'Where you live,\nand how far you walk'}
        add="Add an address"
        rows={[
          {
            name: 'Home',
            tag: 'Used first',
            address: 'B-402, Shivalik Heights, near Iskcon temple',
            art: <Scene xml={rc09.home} width={104} height={118.625} />,
            artTop: 42.4,
            height: 176,
            walk: <Scene xml={rc09.walkHome} width={230} height={14} />,
            walkText: '210 m to Iskcon locker',
          },
          {
            name: 'Work',
            address: '3rd floor, Crescent House, Prahlad Nagar',
            art: <Scene xml={rc09.office} width={98} height={134.185} />,
            artTop: 26.8,
            height: 176,
            walk: <Scene xml={rc09.walkWork} width={230} height={14} />,
            walkText: '350 m to the garden desk',
          },
          {
            name: 'Mum',
            address: 'Opposite Vastrapur Lake',
            art: <Scene xml={rc09.lake} width={112} height={103.289} />,
            artTop: 45.7,
            height: 164,
            walk: <Scene xml={rc09.walkBike} width={230} height={16} />,
            walkText: 'To the door by bike, no drone',
            byBike: true,
          },
        ]}
      />
    ),
    privacy: () => (
      <Privacy
        title="Privacy"
        heading={'What we keep,\nand for how long'}
        rows={[
          {
            name: 'Prescription photo',
            why: 'Only a pharmacist sees it',
            keep: '30 days',
            bar: <Scene xml={rc09.keptPhoto} width={350} height={12} />,
          },
          {
            name: 'SOS place and phone',
            why: 'So help can find you',
            keep: '30 days',
            bar: <Scene xml={rc09.keptSos} width={350} height={12} />,
          },
          {
            name: 'Orders and ratings',
            why: 'Refunds and better times',
            keep: '2 years',
            bar: <Scene xml={rc09.keptOrders} width={350} height={12} />,
          },
          {
            name: 'Addresses',
            why: 'Until you delete them',
            keep: 'Your choice',
            tone: 'choice',
            bar: <Scene xml={rc09.keptAddresses} width={350} height={12} />,
          },
          {
            name: 'Phone number',
            why: 'Staff see the last 4 digits',
            keep: 'Your choice',
            tone: 'choice',
            bar: <Scene xml={rc09.keptPhone} width={350} height={12} />,
          },
          {
            name: 'Card number',
            why: 'Stripe keeps it, we never do',
            keep: 'Never here',
            tone: 'never',
            bar: <Scene xml={rc09.keptCard} width={350} height={12} />,
          },
        ]}
        download="Download my data"
        remove="Delete my account"
        ask="Ask us"
      />
    ),
    offline: () => (
      <Offline
        art={drawn(rc09.parted, 390, 262)}
        title="No internet"
        body="Your drone doesn’t need your phone. SD‑2412 keeps flying to the locker."
        still="This still works"
        rows={[
          { icon: 'lock', name: 'Your code for door B3', sub: 'Saved on this phone', code: '4821' },
          { icon: 'call', name: 'Call the hub', sub: 'Uses the phone network', action: 'Call' },
          { icon: 'cart', name: 'Your cart', sub: '2 items, prices from 18:16' },
        ]}
        last="Last update 18:17, arriving 18:21–18:29."
        retry="Try again"
        auto="We also try again by ourselves."
      />
    ),
  },
  'RC-04': {
    cart: () => (
      <CartView
        state="cart"
        count="8 items"
        onBack={none}
        headline="215 g"
        sub={'of the 2.5 kg\na drone can lift'}
        weight={{ total: 215, limit: 2500, label: 'Your parcel', limitLabel: '2.5 kg' }}
        rows={cartRows}
        onQty={none}
        modes={[
          { key: 'drone', name: 'Drone', value: '17–26 min', on: true },
          { key: 'bike', name: 'Bike', value: '32–44 min' },
        ]}
        onMode={none}
        sums={sums('₹194')}
        total="₹219"
        primary={{ label: 'Go to payment, ₹219', onPress: none }}
      />
    ),
    'too-heavy': () => (
      <CartView
        state="heavy"
        count="11 items"
        onBack={none}
        headline={'Too heavy\nto fly'}
        sub={'835 g over\nthe 2.5 kg limit'}
        weight={{ total: 3335, limit: 2500, label: 'Your parcel, 3.3 kg', limitLabel: '2.5 kg' }}
        rows={[
          { id: 'w', name: 'Drinking water, 1 L', art: 'water-bottle', price: '₹60', qty: 3 },
          ...cartRows,
        ]}
        onQty={none}
        modes={[]}
        sums={sums('₹254')}
        total="₹279"
        primary={{ label: 'Take out 1 bottle, ₹259', onPress: none }}
        secondary={{ label: 'Send it all by bike, 32–44 min', onPress: none }}
        note="With 1 bottle less it weighs 2.3 kg and can fly."
      />
    ),
    'drones-paused': () => (
      <CartView
        state="wind"
        count="8 items"
        onBack={none}
        headline="Too windy for drones"
        sub="Gusts are 14 m/s and our limit is 13. Riders are still going out, at the same price."
        rows={cartRows}
        modes={[
          { key: 'bike', name: 'Bike now', value: '32–44 min', on: true },
          { key: 'drone', name: 'Wait for a drone', note: 'No time yet, wind decides' },
        ]}
        onMode={none}
        sums={sums('₹194')}
        total="₹219"
        primary={{ label: 'Go to payment, ₹219', onPress: none }}
      />
    ),
  },
};

const act = (label: string) => ({ label, onPress: none });

function SosShell({ children, bare }: { children: ReactNode; bare?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: c.background }}>
      <DemoNotice />
      {children}
      {!bare && <Tabs active="sos" width={390} bottom={0} onPress={none} />}
    </View>
  );
}

function PlainShell({ children, tab }: { children: ReactNode; tab: 'rent' | 'profile' }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: c.background }}>
      {children}
      <Tabs active={tab} width={390} bottom={0} onPress={none} />
    </View>
  );
}

const RentShell = ({ children }: { children: ReactNode }) => <PlainShell tab="rent">{children}</PlainShell>;

// The design frame ends where the phone's system bar starts, so the bar acts as the frame's edge.
function DesignFrame({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingBottom: insets.bottom }}>
      <SafeAreaInsetsContext.Provider value={{ ...insets, bottom: 0 }}>
        {children}
      </SafeAreaInsetsContext.Provider>
    </View>
  );
}

export function render(id: string, state?: string) {
  const states = screens[id] ?? {};
  const screen = states[state ?? ''] ?? Object.values(states)[0];
  if (!screen) return null;
  // RC-01 sizes its drawing from the real insets, so it must not get the zeroed one.
  return id === 'RC-01' ? <>{screen()}</> : <DesignFrame>{screen()}</DesignFrame>;
}

const c = theme.colors;
const f = theme.fonts;
const ink = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const sample = StyleSheet.create({
  todayLine: { position: 'absolute', left: 0, top: -30 },
  todayText: { ...ink, position: 'absolute', left: 247.5, top: -30, width: 120, textAlign: 'center', color: c.primary, fontFamily: f.semibold, fontSize: 14, lineHeight: 20 },
  month: { ...ink, position: 'absolute', top: 8, color: c.muted, fontSize: 14, lineHeight: 20 },
  artLabel: { ...ink, position: 'absolute', fontFamily: f.semibold, fontSize: 15 },
  bigMic: { width: 88, height: 88, borderRadius: 44, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  stamp: {
    ...ink,
    position: 'absolute',
    fontFamily: f.semibold,
    fontSize: 14,
    lineHeight: 22,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: c.background,
  },
  page: { width: 390, height: 416, overflow: 'hidden', backgroundColor: c.sandSoft },
  fill: { position: 'absolute', top: 0, left: 0 },
  drone: { ...ink, color: theme.modes.drone, fontSize: 16, lineHeight: 24, marginTop: 2 },
  option: { borderBottomWidth: 1, borderBottomColor: '#E6DFD3' },
  rider: { marginTop: 4 },
  sheetPage: { flex: 1, overflow: 'hidden' },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 392,
    backgroundColor: 'rgba(14,27,44,0.42)',
  },
  sheetWrap: { position: 'absolute', left: 0, right: 0, top: 96 },
  table: { backgroundColor: '#E9DCC4' }, // table colour behind the drawn page in the design
  line: { position: 'absolute', left: 206, width: 176 },
  lineName: { ...ink, fontFamily: f.bold, fontSize: 17, lineHeight: 23 },
  unread: { color: c.warningText },
  lineQty: { ...ink, fontSize: 15, lineHeight: 21 },
  missing: {
    ...ink,
    position: 'absolute',
    left: 76,
    top: 286,
    width: 234,
    textAlign: 'center',
    color: c.warningText,
    fontFamily: f.bold,
    fontSize: 16,
    lineHeight: 23,
  },
});
