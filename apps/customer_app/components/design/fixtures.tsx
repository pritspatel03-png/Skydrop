import type { ReactElement } from 'react';
import { Code, Phone, Welcome } from './RC01';

const none = () => {};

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
};

export function render(id: string, state?: string) {
  const states = screens[id] ?? {};
  return (states[state ?? ''] ?? Object.values(states)[0])?.() ?? null;
}
