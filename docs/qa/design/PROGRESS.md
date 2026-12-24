# Design upgrade progress (branch design-upgrade)

User instruction (2026-12-23): "continue till all is completed" — do every page in the kit order, each checked on the emulator.

## Method per page
1. Read `design-assets/pages/<app>/<page>/*-PROMPT.md`, measurements, pictures; `py -3.11 tools/design/outline.py <html>`.
2. Composed scenes: add the page to `pages` in `tools/art/generate.mjs`, run `node tools/art/generate.mjs`.
3. Presentational view in `apps/<app>/components/design/`, real route wired to it, states in `components/design/fixtures.tsx`
   (`/dev/gallery/<id>?state=`), states listed in `tools/design/pages.json`.
4. `powershell -File tools/design/up.ps1` (do not pipe it), then `node tools/design/shoot.mjs <id>`; limit 2%.
5. typecheck, lint, test; commit `ART-0n: ...` (no attribution lines). Never add values the API does not return.

## Status
| Page | States | Result | Not done |
|---|---|---|---|
| RC-01 | welcome, phone, code | 0.08 / 0.36 / 0.36 % | motion S1-M6; screen reader and small phone checks |
| RC-02 | drop-points, unavailable | 0.42 / 1.19 % | add-address, wrong-pin: no screen or API (S6-BE-02, S6-FE-01); motion |
| RC-03 | search, product, no-result | 1.34 / 0.34 / 1.92 % | back-in-stock bell and pharmacist link hidden on real screens (no endpoint/destination); motion |
| RC-04 | cart, too-heavy, drones-paused | 1.82 / 0.94 / 1.65 % | mode cannot be chosen and no "send by bike" (no API field); gust values not shown; motion |
| RC-05 | needed, reading, read, approved, need-info | 0.54 / 1.65 / 0.93 / 1.09 / 1.67 % | camera button, "Ask Kavya", pharmacist name, per-line boxes hidden on the real screen (no API or destination); motion |
| RC-06 | choose, confirming, declined | 1.50 / 0.21 / 0.75 % | real screen keeps the priority switch and arrival in minutes; refund promise, order number, times, "use another card" hidden; "bank said no" reads "Payment not finished" (cannot be told apart); motion S5-M1 |
| RC-07 | drone, around-zone, bike, why-changed | 0.43 / 1.50 / 1.01 / 1.37 % | real screen draws the route on a plain ground (no street map), shows minutes, not clock times; order number, call/report links, rider code, why-timeline and bike switch hidden (no API); motion |
| RC-08 | arrived, open, rate | 1.82 / 0.46 / 0.76 % | real screen has no door-open state, problem button, rating tags or comment (no API/UI for them); locker drawing does not highlight the slot; motion S2-M4/M5 |
| RC-09 | saved-addresses, privacy, offline | 2.07 / 1.75 / 1.57 % (first is just over the 2 % limit, mostly the existing tab bar) | gallery only: the app has no address list, privacy page or offline detection, and no endpoints for them; strings are sample text, not i18n keys |

Real screens of RC-01..04 are covered by type-check and tests only: not yet run on the emulator against a live API.
New files need an app restart (`up.ps1`) before `shoot.mjs`, otherwise the capture is blank.

The kit has no RC-10., S7x/S8x/S9x customer pages (S9 already has earlier designs, compare first), hub (RH, S7x-07/08, S8x-05, S9x-08..10), dashboard (RO, S7x, S8x, S9x), IDx.
