# Sprint 7 final check

All data is simulated. Run on one Windows laptop, local services only (no staging, no phone or tablet).

## Automated suites

| Suite | Result |
|---|---|
| API (Vitest, throwaway database) | 135 passed |
| ML service (pytest) | 32 passed, 2 skipped |
| Simulator (pytest) | 15 passed |
| Dashboard (Vitest) | 16 passed |
| Customer app (Jest) | 12 passed |
| Hub app (Jest) | 5 passed |
| Type-check: API, dashboard, both apps | clean |
| Dashboard production build | succeeds (one bundle over 500 kB) |

The new dashboard pages have no component tests.

## Scenarios, on the local stack with the simulator

| Scenario | Result |
|---|---|
| Closed area across a flight in the air | pass: re-routed, never entered it, arrived |
| Closed area over the drop point | drone turns back; the order now moves to a bike (was stuck "in flight", also on `main`) |
| Drone at 25% with a queued order | pass: waited, showed the wait, took off once charged |
| "My dad's BP tablets, same as last month" | repeats the last order; a prescription medicine is explained, not added. It does **not** check that the last order held a BP medicine |
| Dose question, copilot write request | refused / blocked |
| Kite season on, expiry return, past-date batch, risk confirm | pass |

## Screens

- Customer (talk, kite, battery wait) and hub expiry (tablet and phone widths): render and interaction tests in Jest.
  **Never run on a device or emulator**, so layout, microphone, audio and animation are unchecked.
- Dashboard: viewed in a browser. With reduce motion on, no animation over 200 ms ran on Today, Ask, Orders, Airspace or Fleet.
- `npm run visual -- --app dashboard` against the production build: 10 pass, 4 differ by 3.5-4.5%
  (S2x-05, S3x-10, S4x-06, S4x-07), with the same figures on `main`. The 4 Sprint 7 cases are "not built"
  (no gallery states). Customer and hub visual cases were not run.
  The tool does not work against the dev server: its fake-API rule also catches `src/api` files.

## Not done

- Motion registry: S7-M1-M12 are left `todo`; timings were not compared with the preview.
  No live word-by-word transcript (M1); the speaker icon is not a level-driven equaliser (M2).
- Copilot 25-question eval: not measured (no language model on this machine). Only the built-in questions work without one.
- Assistant eval: rules engine only, 30/30 carts and 10/10 unsafe refused, on cases written with the code.
- Speech: synthetic voice only; team recordings still needed.
- Risk model: AUC 0.70 vs 0.69 for simple rules, on synthetic labels. See `ml/reports/risk.md`.
- No pharmacist chat; "Faster by bike now?" has no switch action; no scheduled orders for after kite hours.
- Assistant cart changes are applied on the phone (there is no server cart).
- "Call customer" is left out of the risk panel: staff only see the last four digits.
- Discounts are recorded and shown to staff; customer prices do not change.
- Expiry rules follow the ticket (under 30 days = discount), so the design's "20 days -> Move" example differs.
- Lint: a `react-hooks/exhaustive-deps` "rule not found" error remains in two older files.

## English only and autonomy

A search of the app and dashboard screens found no Gujarati or Hindi text and no manual flight controls.

## Before using it

New packages: shapely, sqlglot, scikit-learn, faster-whisper, piper-tts (ML); terra-draw (dashboard);
expo-audio, expo-speech (customer app, needs a new development build). Run the database migrations.
