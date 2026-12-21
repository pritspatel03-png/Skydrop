# Sprint 7 final check

All data is simulated. Run on one Windows laptop, local services only (no staging, no phone or tablet).

## Automated suites

| Suite | Result |
|---|---|
| API (Vitest, throwaway database) | 129 passed |
| ML service (pytest) | 32 passed, 2 skipped |
| Simulator (pytest) | 15 passed |
| Dashboard (Vitest) | 16 passed |
| Customer app (Jest) | 5 passed |
| Hub app (Jest) | 1 passed |
| Type-check: API, dashboard, both apps | clean |

The customer and hub Jest suites contain no tests for the new screens. The new dashboard pages have no tests.

## Scenarios

| Scenario | How checked | Result |
|---|---|---|
| Order phrase → cart change | live API, typed text | pass (2 × paracetamol added) |
| Dose question → refusal | live API | pass |
| Temporary zone → new route | live API, route check | pass (2.71 km straight → 3.02 km around) |
| Temporary zone → flight in the air re-routed | not run | — |
| Kite season on | live API | active; drone → bike covered by a unit test only |
| Battery-wait | type-check only; no test for battery dispatch and `demo:scenario` not run | **not verified** |
| Copilot write request | live API and browser | blocked (422) |
| Risky order → confirm | live API (a low-risk order) | confirm saved; no high-risk order in the browser |
| Expiry return, past-date batch | live API | pass |
| Hub expiry screen, talk-to-order screen, kite and battery customer screens | type-check only | **never run on a device** |

## Not done

- `npm run visual` not run. Sprint 7 cases are merged into `tools/visual/screens.json`, but the dev galleries have no Sprint 7 states, so they report "not built".
- Motion registry: S7-M1–M12 are left `todo`. None was checked against the preview for timing, or with reduce motion on.
  Known gaps: no live word-by-word transcript (M1), the speaker icon is not a level-driven equaliser (M2).
- Copilot 25-question eval: not measured (no language model on this machine). Without a model only the built-in questions work.
- Assistant eval: rules engine only, 30/30 carts and 10/10 unsafe refused, on cases written with the code. Model path never exercised.
- Speech: synthetic voice only; team recordings still needed.
- Risk model: AUC 0.70 vs 0.69 for simple rules, on synthetic labels. See `ml/reports/risk.md`.
- No pharmacist chat; "Faster by bike now?" has no switch action; no scheduled orders for after kite hours.
- Assistant cart changes are applied on the phone (there is no server cart).
- "Call customer" is left out of the risk panel: staff only see the last four digits.
- Discounts are recorded and shown to staff; customer prices do not change.
- Expiry rules follow the ticket (under 30 days = discount), so the design's "20 days → Move" example differs.

## English only and autonomy

A search of the app and dashboard screens found no Gujarati or Hindi text and no manual flight controls.

## Before using it

New packages: shapely, sqlglot, scikit-learn, faster-whisper, piper-tts (ML); terra-draw (dashboard);
expo-audio, expo-speech (customer app, needs a new development build). Run the database migrations.
