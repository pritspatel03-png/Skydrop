# Sprint 5 verification

The [dashboard recording](safety-eta.webm) uses synthetic data, a local API and a disposable PostgreSQL database. The test supplies a dispatcher identity. It exercises hub selection, manual hold and release, citywide kite mode, customer safety status, and the bike filter on the ETA chart.

[See fleet and safety](fleet.png) · [See ETA accuracy](accuracy.png)

## Reproduce the integrated demo

Run from the repository root on Windows with local PostgreSQL/PostGIS and Redis available, Node dependencies installed, a Python virtual environment at `.venv`, and Playwright Chromium installed. The test harness requires local database creation rights, ports 18735 and 18736, and the synthetic files under `data/seed` and `data/prescriptions`. It creates a random database, seeds that database and drops it on exit. It never runs the general seed against the development database.

```powershell
npm.cmd run build -w apps/dashboard
Push-Location services/api
../../node_modules/.bin/tsx.cmd test/sprint5-demo.mts
Pop-Location
```

The API test uploads rx_000001.jpg, waits for the Python OCR response, checks a pharmacist-approved generic for SKD0041, records customer consent, places the generic order and verifies signed decline and success events. These are local Stripe fixtures. The dashboard video covers only the browser portion.

## Local checks

```powershell
npm.cmd run typecheck -w services/api -w apps/customer_app -w apps/hub_app -w apps/dashboard
npm.cmd run lint -w services/api -w apps/customer_app -w apps/hub_app -w apps/dashboard
npm.cmd test -w services/api -- --testTimeout=20000
npm.cmd test -w apps/dashboard
npm.cmd test -w apps/customer_app -- --runInBand
npm.cmd test -w apps/hub_app -- --runInBand
Push-Location services/ml
../../.venv/Scripts/python.exe -m pytest -q
Pop-Location
```

The API tests use a fresh database name per invocation. Mobile Jest tests cover login rendering, signed-out onboarding and the mocked Payment Sheet. Android export verifies bundling. These checks do not exercise native payments.

## Data and models

Run `python ml/train_eta.py` in the project environment to refresh the four LightGBM models, conformal radius, dashboard holdout data and [ETA model card](../../model-card-eta.md). The rider test set is the final 14 UTC days, charted by local IST date. The baseline and leg chart use historical trips. Live delivered orders contribute to aggregate errors and jumps. No jump metric is available without live trips. Drone and walking estimates are formula-based.

Run `python ml/read_rx.py` and `python ml/evaluate_rx.py` to reproduce the [OCR report](../../../ml/reports/rx.md). Cached OCR under `cache/rx_ocr` is for synthetic files only. The match metric checks salt and strength at the corresponding line number. It does not validate dose, quantity, or clinical suitability. Pack quantities are entered by a pharmacist.

## Service configuration

- Use synthetic prescriptions for demos. The local storage adapter writes under the OS account's home directory in `.skydrop/rx`. Production requires a private S3-compatible bucket via RX_BUCKET, optional RX_ENDPOINT, AWS_REGION and the AWS credential provider chain. Files use ten-minute signed reads. Verify storage permissions and the retention job in the target environment.
- The Node API posts the image bytes to the token-protected ML service. No public file URL is needed for OCR. Single-page PDF, JPEG and PNG uploads are limited to 5 MB. A failed parse goes to manual review.
- Low-confidence fallback can use a locally installed vision model via RX_LOCAL_VISION_MODEL and the loopback Ollama API. It is disabled by default. The fallback test uses a stub. No external vision service receives prescription images.
- Use the Stripe test setup in the root README. Keep test keys in the API environment. Never paste secrets into chat. Test on a native build with webhook forwarding running.
- The updated static seed includes catalog mappings and Jan Aushadhi packs. The general seed truncates existing tables. Use a disposable demo database or migrate existing catalog data separately.

## Remaining acceptance checks

Record native checkout success, decline, retry, and prescription review on connected devices. Verify live rider and drone transitions, emergency simulator commands and weather holds visually. The dashboard capture covers manual and kite holds. Compare the mobile and dashboard screens with the Sprint 5 references, including motion, and complete the app-wide localization audit. The existing comparison and hub-planner scenarios still need pitch evidence.


## Kit comparisons

The earlier integrated recording predates the compact navigation and dashboard layout. For current visuals, run the production dashboard with Playwright fixtures. The fixtures intercept API calls, block writes and use synthetic data. The visual runner requests reduced motion for static comparisons.

```powershell
npm.cmd run build -w apps/dashboard
node_modules/.bin/vite.cmd preview apps/dashboard --host 127.0.0.1 --port 5173
```

In a second shell, run the following commands from the project root.

```powershell
$env:VISUAL_DASHBOARD_URL = 'http://127.0.0.1:5173'
node_modules/.bin/tsx.cmd tools/visual/run.ts --inventory
node_modules/.bin/tsx.cmd tools/visual/run.ts --app dashboard
```

Open `tools/visual/report/index.html` to inspect each reference, rendered screen and difference. Use `--strict` to fail on missing routes too. The runner opens the actual fleet, live map, accuracy and orders routes for S5x-08 through S5x-11. It checks the landing reason guard and selects a replacement drone without sending a command. A missing gallery route does not establish whether a production feature exists.
