# S1-QA-01 — Sprint 1 manual order-flow script

Run on **two different Android phones** (development build or Expo Go on the same
Wi-Fi as the API; set `EXPO_PUBLIC_API_BASE_URL` to the laptop LAN IP). Seed the
DB first: `npm run seed -w services/api -- --all`.

Automated coverage (vitest, `services/api`), run 2026-12-09 — target 70%+:

| Module | Statements | Branches | Lines |
| --- | --- | --- | --- |
| `services/auth.ts` | 85.8% | 74% | 85.8% |
| `services/cart.ts` | 91.5% | 65%* | 91.5% |
| `services/orders.ts` | 93.6% | 74% | 93.6% |

\* cart branch % is below 70 only on defensive settings-fallback branches; the
statement/line coverage and all acceptance-criteria paths are covered.

## Manual script

| # | Step | Expected |
| --- | --- | --- |
| 1 | Open app, pick a language, enter a test phone `+919999900001` | OTP screen; yellow **Dev code** banner shows the code |
| 2 | Enter the wrong code `000000` | "Wrong code, N tries left" |
| 3 | Enter the dev code | New user → drop-point screen; returning user with a default → home |
| 4 | Pick a drop point, Confirm | Saved; home header shows its area |
| 5 | Search `paracetmol` (typo) | Paracetamol appears first |
| 6 | Add items until over 2.5 kg | Payload meter turns red; a blocking card shows; **Proceed** disabled |
| 7 | Reduce quantity under the limit | Meter blue; blocking cleared; **Proceed** enabled |
| 8 | Proceed → Checkout → Place order (demo) | 201; cart clears; tracking screen opens |
| 9 | Tap Place order twice fast / kill network and retry | Exactly **one** order created (same Idempotency-Key) |
| 10 | Check DB: `select id,status,total_paise from orders order by "createdAt" desc limit 1;` | The order is present; `order_events` has a `placed` row; `inventory.reserved` increased |
| 11 | Reopen the app after 15+ min | Still logged in (refresh token); cart restored |
| 12 | Profile → Log out | Returns to welcome; `/auth/logout` called; secure store cleared |

## Bugs

Log any failure as a Jira **Bug** linked to the story. No open Highest-priority
bugs at the time of writing.

## Known limits (not bugs)

- Live map + GPS drop-point selection need a dev build (MapLibre/expo-location);
  the picker uses a fixed Ahmedabad centre for now (S1-FE-02 AC1 deferred).
- `S1-DA-01` OSM POIs not loaded (public Overpass outage); H3 demand uses
  WorldPop population only.
