# SkyDrop

AI delivery platform for pharmacies and daily essentials in Ahmedabad, India. Orders go by bike rider, walking or drone (where allowed); drones and riders are **simulated** and all data is **synthetic**.

Student project. See [`CLAUDE.md`](CLAUDE.md) for the rules and [`docs/tickets/`](docs/tickets/README.md) for the backlog.

## Folder guide

| Path | What |
| --- | --- |
| `apps/customer_app` | React Native + Expo app for customers |
| `apps/hub_app` | React Native + Expo app for hub / pharmacy staff (tablet + phone) |
| `apps/dashboard` | Vite + React ops dashboard (web) |
| `services/api` | Node + Express + Prisma main API (Postgres + PostGIS, Redis) |
| `services/ml` | Python FastAPI ML service, internal, called only by the API |
| `services/simulator` | Python asyncio drone/rider simulator, publishes to Redis |
| `packages/shared` | TS: API client + generated types, error messages, format helpers, design tokens |
| `packages/ui-native` | TS: shared React Native theme and components |
| `ml/` | Notebooks and nightly jobs (empty for now) |
| `data/` | Data scripts and small seeds (`raw/`, `processed/` are gitignored) |
| `docs/` | Tickets, API conventions, design, deploy and auth design |

## Run locally

Prerequisites: Docker, Node 20+, Python 3.11+.

```bash
cp .env.example .env
make up        # starts db, redis, api, ml, simulator via Docker Compose
```

Then open http://localhost:8000/api/v1/health — it should return `{"status":"ok",...}`.

Other targets: `make down`, `make logs`, `make migrate`, `make seed`, `make test`, `make demo-reset`.

> **Windows users without `make`:** run the same thing with Docker Compose directly, e.g.
> `docker compose up -d` (instead of `make up`), `docker compose down`, `docker compose logs -f`.
> Each `make` target below its name in the [`Makefile`](Makefile) shows the equivalent command.

### Install JS dependencies (for editing outside Docker)

```bash
npm install          # installs all workspaces
npm run typecheck
npm run lint
```

### Apps on a phone

The Expo apps need a **development build** (EAS / `expo-dev-client`), not Expo Go, once MapLibre and Stripe are added (Sprint 1+). Until then Expo Go works. See each app's README and [`docs/deploy.md`](docs/deploy.md).

Set `EXPO_PUBLIC_API_BASE_URL` to your laptop's LAN IP (e.g. `http://192.168.1.20:8000`) so a real phone on the same Wi-Fi reaches the API.

## Working rules

- **Branches:** `feature/SKY-<number>-short-name`.
- **Commits:** start with the Jira ref, e.g. `S0-BE-01: create monorepo`.
- Read `docs/tickets/<ref>.md` before building a ticket; build exactly its acceptance criteria.
- Never commit secrets. Keep `.env.example` updated when you add a variable.

## Seed data & demo logins

`npm run seed -w services/api` (or `-- --static` / `-- --orders`) loads the
Ahmedabad dataset: 4 categories, 100 products, 3 hubs, 20 drop points, 6 drones,
inventory, and ~6 months of synthetic delivered orders. All order data is
**simulated**.

Demo accounts (dev OTP is printed to the API log and returned as `dev_otp`;
these fixed test numbers always accept OTP **`123456`**):

| Phone | Role |
| --- | --- |
| `+919999900001` | customer |
| `+919999900010` | hub staff (Navrangpura, pharmacist) |
| `+919999900020` | dispatcher |
| `+919999900030` | admin |

## Docs

- [API conventions](docs/api-conventions.md)
- [Auth design (Sprint 1 OTP login)](docs/auth-design.md)
- [Deploy / staging](docs/deploy.md)

## Sprint 5 card checkout

[Verification guide, dashboard recording and remaining device checks](docs/qa/sprint5/README.md)

Set STRIPE_SECRET_KEY (sk_test_), STRIPE_PUBLISHABLE_KEY (pk_test_) and STRIPE_CURRENCY=inr on the API.
Run `stripe listen --forward-to localhost:8000/api/v1/webhooks/stripe` and set STRIPE_WEBHOOK_SECRET to the listener signing secret before starting the API.
Rebuild the native customer app with the Stripe plugin. Choose Card and use 4242 4242 4242 4242 for success or 4000 0000 0000 0002 for decline with a future expiry and any valid CVC. Demo payment works without Stripe.

## Collect public web data

The default CLI uses Scrapling for static HTML and DDGS for search without an API key.
Run once from the root with uv installed.

```sh
uv venv cache/web-env --python 3.11
uv pip install --python cache/web-env --link-mode copy scrapling==0.5.4 ddgs==9.16.1 markdownify==1.2.4
```

Use public material you
have permission to collect. Keep patient information and private URLs out of queries.

```sh
npm run web:data -- scrape https://example.com
npm run web:data -- map https://example.com 20
npm run web:data -- search "Ahmedabad public transport" 3
npm run web:data -- crawl https://example.com 5
```

Scrape reads one page. Map discovers URLs. Search retrieves matching pages.
Crawl follows same-host links. JavaScript is not rendered. The optional limit
for map, search and crawl defaults to 5 and accepts 1 through 100. Failed pages count toward the limit.

Each run writes a timestamped JSON file in the ignored `cache/web/` directory.
Review the returned Markdown, links and metadata before reuse. The CLI leaves
the catalog and training datasets unchanged.

For optional paid Firecrawl requests, run `npm install`, set `FIRECRAWL_API_KEY`
in the root `.env`, and substitute `web:firecrawl` for `web:data` above.
Firecrawl output goes to `cache/firecrawl/`.
