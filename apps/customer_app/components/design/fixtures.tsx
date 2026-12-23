import type { ReactElement, ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Scene } from '@skydrop/ui-native/src/art';
import { Code, Phone, Welcome } from './RC01';
import { DropPoints, Unavailable } from './RC02';
import { scenes as rc02 } from './scenes-rc02';
import { NoResult, Product, Results } from './RC03';
import { CartView, type CartRow } from './RC04';

const none = () => {};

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
  return screen ? <DesignFrame>{screen()}</DesignFrame> : null;
}
