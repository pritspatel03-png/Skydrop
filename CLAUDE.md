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


## Development tools and skills

Use the following tools when installed. Existing SkyDrop architecture, ticket acceptance criteria, safety rules and the Patang design system always take precedence over third-party skills.

### Token efficiency and code quality

- **Graphify:** Use the repository knowledge graph for architecture discovery, dependency analysis and locating relevant files. Verify against actual source code before making changes. Update the graph when significant architectural changes make it stale.
- **Ponytail:** Prefer simple implementations, existing components and reusable functions. Avoid unnecessary abstractions, dependencies and features outside the ticket scope.
- **RTK:** Use configured RTK hooks to compress terminal output. Inspect full output when debugging requires it.
- Read only files relevant to the current ticket.
- Keep explanations concise without omitting important errors, risks or acceptance criteria.
- Never sacrifice correctness, security, accessibility or testing to reduce token usage.

### Frontend design skills

Select the appropriate design skill based on the task:

- **UI UX Pro Max:** UX planning, information hierarchy, responsive layouts and accessibility.
- **Hallmark:** Visual direction, distinctive interfaces and major redesigns.
- **Frontend Design:** Implementing polished, production-quality frontend components.
- **Impeccable:** Auditing, refining and polishing existing interfaces.

### Design constraints

- The Patang design system is the single source of truth.
- Design skills must not introduce new colours, fonts, spacing values or radius values outside the existing design tokens.
- Ticket-specific design frames take precedence over generated design suggestions.
- Preserve existing functionality, API contracts, navigation and i18next translations.
- Never introduce a new UI library or change the frontend stack without approval.
- Avoid generic AI aesthetics, unnecessary gradients, excessive cards, decorative clutter and unnecessary animations.
- For React Native, use native-compatible components. Never introduce browser-only APIs or HTML elements.
- Preserve delivery-mode colour, shape, icon and text conventions.
- Respect reduce-motion preferences and minimum tap targets.

### Skill selection by task

| Task | Preferred tools |
| --- | --- |
| Backend implementation | Graphify, Ponytail, RTK |
| Bug fixing | Graphify, Ponytail, RTK |
| Customer or hub screen | UI UX Pro Max, Frontend Design |
| Dashboard implementation | UI UX Pro Max, Frontend Design |
| Approved major redesign | Hallmark |
| Existing UI refinement | Impeccable |
| Architecture analysis | Graphify |

Do not invoke all design skills simultaneously. Use only the skills relevant to the current task.

### Implementation workflow

1. Read the ticket and its acceptance criteria.
2. Consult Graphify when an up-to-date graph exists.
3. Inspect relevant source files and existing reusable components.
4. For frontend tickets, inspect the referenced design frame and design tokens.
5. Select the minimum necessary skills.
6. Implement the smallest complete solution.
7. Verify functionality, responsiveness, accessibility and error states.
8. Run relevant lint, type-check and tests.
9. Report each acceptance criterion as done or not done with a reason.

Never expand ticket scope merely because a skill suggests additional improvements.

## Automatic skill activation

Automatically select and invoke relevant installed skills based on the task. Do not wait for the user to explicitly mention a skill.

### Default development workflow

- Always consult Graphify for repository exploration when an up-to-date graph exists.
- Apply Ponytail principles to all coding tasks to minimize unnecessary code, dependencies and abstractions.
- For frontend tasks, automatically select the appropriate design skills:
  - UI UX Pro Max for UX planning, layouts and accessibility.
  - Frontend Design for implementing polished interfaces.
  - Hallmark for new visual concepts and approved major redesigns.
  - Impeccable for auditing and refining existing interfaces.
- Invoke the actual installed skill when available, rather than merely imitating its principles.
- Use only relevant skills. Avoid loading overlapping skills unnecessarily.
- For substantial frontend changes, perform a design review before marking the ticket complete.
- Preserve the Patang design system, existing stack, API contracts, pharmacy safety rules and ticket acceptance criteria.
- If a skill is unavailable, continue using the existing project rules.

The user should never need to explicitly request skill activation. Infer the appropriate workflow from the task.