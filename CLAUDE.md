# SkyDrop: rules for Claude Code

SkyDrop is a student project: an AI delivery platform for pharmacies and daily essentials in Ahmedabad, India. Orders go by bike rider, walking or drone (drone only where allowed). Drones and riders are simulated. All order data is synthetic and must be labelled "Simulated data" wherever ML results are shown.

## Stack (do not change without asking)

| Part | Folder | Tech |
| --- | --- | --- |
| Customer app | apps/customer_app | React Native + Expo (development build, not Expo Go), expo-router, TanStack Query, zustand, TypeScript |
| Hub app | apps/hub_app | Same as customer app; tablet landscape + phone portrait |
| Ops dashboard | apps/dashboard | React 18 + Vite + TypeScript, React Router, TanStack Query, Tailwind, MapLibre GL JS, deck.gl |
| Main API | services/api | Node 20 + Express + TypeScript, Prisma, PostgreSQL 16 + PostGIS, zod, pino, Vitest + Supertest |
| ML service | services/ml | Python 3.11 + FastAPI, internal only, called only by the Node API with header X-Service-Token |
| Simulator | services/simulator | Python 3.11 asyncio, publishes telemetry to Redis channel "telemetry" |
| Shared code | packages/shared, packages/ui-native | API types (generated from OpenAPI), API client, error messages, design tokens, RN components |

Monorepo uses npm workspaces. Local run: `make up` (Docker Compose).

## Where things are

- `docs/tickets/<ref>.md`: one file per Jira ticket with goal, details, acceptance criteria, API contract and data fields. `docs/tickets/README.md` is the index by sprint.
- Screen designs: the Claude design canvas "SkyDrop Sprint 0 Screens (Patang)" (https://claude.ai/artifact/Xs1HGz6xCBYDqS5E4yUSZT). Frames are named with ticket refs; PNG exports go in `docs/design/<ref>.png`.
- `docs/motion.md`: animations and transitions, with a ready prompt.
- Sprints 0-6 are the MVP. Sprint 7 and the backlog (BL-*) are later.

## How to work

- Each task has a Jira ref like `S1-BE-03`. Read `docs/tickets/<ref>.md` before starting. Build exactly what its acceptance criteria say, nothing more.
- Branch: `feature/SKY-<number>-short-name`. Commit messages start with the ref: `S1-BE-03: phone OTP session endpoint`.
- Small commits. Run lint, type-check and tests for the parts you touched before saying a task is done.
- When a ticket is done, list each acceptance criterion with "done" or "not done + why".
- Ask before: deleting files, changing the stack, adding a paid service, changing an API contract, or editing CI/deploy settings.
- Never commit secrets. Use `.env` (ignored) and keep `.env.example` updated when you add a variable.

## Login

We use our **own phone OTP login** in the Node API (ticket S1-BE-03). No Firebase or other login service. In development the OTP is printed to the API log and returned as `dev_otp` when `OTP_DEV_MODE=true`. Access JWT 15 min, refresh token 30 days, rotated on every use.

## Payments

Stripe in test mode only (Payment Sheet in the app, PaymentIntent + webhook in Node). Only the webhook marks an order paid. A 'demo' payment method stays for offline demos. No Razorpay.

## AI and LLM use

Our own trained models and optimisers (LightGBM, OR-Tools, PaddleOCR, rules) need no external API. Only the language features (voice assistant, ops copilot, daily summary, OCR fallback, address-parse fallback) use a large language model, through one switchable client: `LLM_PROVIDER=ollama` (free, local) or an API provider with `LLM_API_KEY` on the server only. Never put an AI key in an app.

## API conventions (all endpoints)

- Base path `/api/v1`. Auth header `Authorization: Bearer <jwt>`. Language header `Accept-Language: en | gu | hi`.
- Money: integer paise (13300 = Rs 133.00). Weight: integer grams. Distance: km.
- Time: ISO 8601; store UTC, show IST in apps.
- IDs: prefix + ULID (usr_, hub_, dp_, prd_, ord_, drn_, rdr_, flt_, zn_, hld_, rr_, rx_, adr_).
- Location `{"lat": 23.03, "lng": 72.58}`. GeoJSON coordinates are `[lng, lat]`.
- Lists: `?limit=20&cursor=...` -> `{"items": [], "next_cursor": null}`.
- Errors, always: `{"error": {"code": "UPPER_SNAKE_CODE", "message": "...", "details": {}}}`. Codes 400, 401, 403, 404, 409, 422, 423, 429, 500, 503.
- Business problems in cart quote are not errors: they come back in `blocking_reasons[]`.
- Roles: customer, hub_staff (optionally is_pharmacist), dispatcher, admin. Every route checks role; hub staff only see their own hub.

## Database

- Prisma + PostgreSQL with PostGIS. Geography columns use `Unsupported("geography(Point,4326)")` (or LineString/MultiPolygon) with raw SQL queries and GIST indexes.
- Use migrations for every schema change. Never edit an applied migration.
- Stock changes always write `inventory_movements`; order status changes always write `order_events`.

## Frontend rules

- Look: "Patang" design system. Screens are in the design canvas "SkyDrop Sprint 0 Screens (Patang)"; frame names carry the ticket ref. Marigold buttons always have ink text. Every delivery mode shows colour + shape + icon + word (drone violet kite-diamond, bike haldi circle, walk mint square).
- Motion: follow `docs/motion.md`; every animation must respect reduce motion.

- Colours, radius, spacing and fonts come only from `packages/shared/src/theme/tokens.json`. No hard-coded colours.
- Screens follow the Figma frames named by ticket ref (for example "S1-FE-05 Cart"). Exports live in `docs/design/` when available.
- Every screen needs loading, empty and error states. API errors are shown using the error-code message map in `packages/shared`.
- All user-facing text in the customer app goes through i18next keys (en, gu, hi).
- Min tap target 48 px (56 px in the hub app).

## Safety rules (pharmacy)

- AI never approves a prescription. A pharmacist with is_pharmacist=true must approve before prescription items are packed.
- The assistant never gives medical advice (dosage, symptoms, drug choice). It refuses and offers the pharmacist.
- Schedule X / narcotic medicines are never sellable.
- Use only synthetic patient data. Mask phone numbers in staff and ops lists (last 4 digits).
- No-fly zones in seed data are approximate; label them "verify on Digital Sky".

## Useful commands

- `make up` / `make down` / `make logs` / `make migrate` / `make test`
- `npm run gen:api -w packages/shared` after any API schema change
- `npx expo start` inside an app folder (needs the development build on the phone)
