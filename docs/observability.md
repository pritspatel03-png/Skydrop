# Error tracking (S2-DO-01)

Sentry is **off by default** — every integration is gated on a DSN env var being
set, so dev and CI send nothing. Release = `SENTRY_RELEASE` (set to the git SHA
in deploy), environment = `APP_ENV` (`dev` | `staging` | `demo`).

**Phone numbers and OTPs never leave the process.** Each `beforeSend` masks
phones to `+91******1234` (keep country code + last 4) and redacts any
`otp` / `secret` / `token` / `password` / `refresh` field. Verified by
`services/api/test/sentry.test.ts`.

| Project | SDK | Enabled by | Where init happens |
| --- | --- | --- | --- |
| API (Node) | `@sentry/node` | `SENTRY_DSN` | `src/lib/sentry.ts`, called in `server.ts`; 5xx captured in the error handler |
| ML service (Python) | `sentry-sdk` | `SENTRY_DSN` | `app/obs.py` → `init_sentry()` in `main.py` |
| Simulator (Python) | `sentry-sdk` | `SENTRY_DSN` | `app/obs.py` → `init_sentry()` in `main.py` |
| Dashboard (React) | `@sentry/react` | `VITE_SENTRY_DSN` | `src/main.tsx` |
| Customer & hub apps | `@sentry/react-native` | `EXPO_PUBLIC_SENTRY_DSN` | **not installed yet** — add in a dev build (below) |

## Env

```
APP_ENV=staging
SENTRY_RELEASE=<git-sha>
SENTRY_DSN=<node dsn>            # API + python services
# dashboard (set in Vercel, not .env):
VITE_SENTRY_DSN=<react dsn>
VITE_APP_ENV=staging
VITE_SENTRY_RELEASE=<git-sha>
```

## React Native apps (deferred to a dev build)

`@sentry/react-native` is a native module, so it can't run in Expo Go or a plain
Metro bundle — it needs a development/EAS build. When you make that build:

```
cd apps/customer_app   # and apps/hub_app
npx expo install @sentry/react-native
```

Then add to the app entry, gated the same way:

```ts
import * as Sentry from '@sentry/react-native';
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
if (dsn) Sentry.init({ dsn, release: process.env.EXPO_PUBLIC_SENTRY_RELEASE, environment: process.env.EXPO_PUBLIC_APP_ENV, beforeSend: /* reuse the phone mask */ });
```

Wrap the root layout with `Sentry.wrap(...)` and add the Expo config plugin per
the current Sentry Expo docs.

## Verifying (AC1 / AC2)

- Set the DSNs, run each service, trigger a test error (e.g. an unhandled route
  throw in the API), and confirm it shows in Sentry tagged with the git-SHA release.
- In the event payload, confirm no full phone number and no OTP appear.
