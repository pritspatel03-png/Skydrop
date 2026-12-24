import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import { App } from './App';
import './index.css';
import './design.css';

// Error tracking (S2-DO-01). Disabled unless VITE_SENTRY_DSN is set.
const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
if (dsn) {
  Sentry.init({
    dsn,
    release: (import.meta.env.VITE_SENTRY_RELEASE as string) ?? 'dev',
    environment: (import.meta.env.VITE_APP_ENV as string) ?? 'dev',
    beforeSend: (event) => {
      // Mask phone numbers before sending.
      const s = JSON.stringify(event).replace(/\+\d{7,15}/g, (m) => {
        const d = m.slice(1);
        const cc = Math.max(0, d.length - 10);
        return `+${d.slice(0, cc)}${'*'.repeat(Math.max(0, d.length - cc - 4))}${d.slice(-4)}`;
      });
      return JSON.parse(s);
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
