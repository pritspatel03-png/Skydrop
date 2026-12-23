import type { ReactElement } from 'react';
import { Scene } from '@skydrop/ui-native/src/art';
import { Code, Phone, Welcome } from './RC01';
import { DropPoints, Unavailable } from './RC02';
import { scenes as rc02 } from './scenes-rc02';

const none = () => {};

const drawnMap = (xml: string) => (width: number, height: number) => (
  <Scene xml={xml} width={width} height={height} fit="slice" />
);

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
};

export function render(id: string, state?: string) {
  const states = screens[id] ?? {};
  return (states[state ?? ''] ?? Object.values(states)[0])?.() ?? null;
}
