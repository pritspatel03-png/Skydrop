import type { ReactElement, ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Scene } from '@skydrop/ui-native/src/art';
import { Code, Phone, Welcome } from './RC01';
import { DropPoints, Unavailable } from './RC02';
import { scenes as rc02 } from './scenes-rc02';
import { NoResult, Product, Results } from './RC03';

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
