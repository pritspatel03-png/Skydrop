# Demo stack (fake data, fixed OTP)

A second API next to staging for testing every app without real SMS.
Staging stays locked. The demo API is public but holds only synthetic data,
has its own database, redis and simulator, and never touches staging data.

| Part | Where |
| --- | --- |
| Demo API | `https://<DEMO_API_DOMAIN>` (second DuckDNS name, same VM IP) |
| Demo DB | Neon database `skydrop_demo` (separate from staging) |
| Demo dashboard | second Vercel project, root `apps/dashboard` |
| Demo apps | EAS profile `demo` (customer + hub APKs) |

## One-time setup

1. **DuckDNS**: add a second name (for example `skydrop-demo`) pointing to the VM's Elastic IP. The EAS `demo` profile assumes `skydrop-demo.duckdns.org`; edit `apps/*/eas.json` if you pick another.
2. **Neon**: in the SQL editor of the staging project run `CREATE DATABASE skydrop_demo;`, then connect to `skydrop_demo` and run `CREATE EXTENSION IF NOT EXISTS postgis;`. Copy its pooled and direct URLs.
3. **VM**: `cp deploy/.env.demo.example deploy/.env.demo`, fill it, `chmod 600`. Add `DEMO_API_DOMAIN=skydrop-demo.duckdns.org` to `deploy/.env.prod`. Use a different `JWT_SECRET` from staging. `ML_SERVICE_TOKEN` must equal the one in `.env.prod`.
4. **Deploy**: `./deploy.sh` (it detects `.env.demo`, migrates the demo DB and starts the `demo` profile). Caddy picks up the new domain on restart: `docker compose --env-file .env.prod --env-file .env.demo --profile demo -f docker-compose.prod.yml up -d --force-recreate caddy`.
5. **Seed the fake data** from your laptop (the prod image has no CSVs), with the DIRECT demo URL:
   ```bash
   DATABASE_URL='<direct skydrop_demo url>' \
   CONFIRM_STAGING_SEED='<neon-host>/skydrop_demo' \
   npm run seed -w services/api -- --demo-reset
   ```
   `--demo-reset` loads 3 hubs, 100 products, drones, riders, ~6 months of simulated orders,
   the 4 role users and Meena/Arjun/Riya with addresses, a prescription and 2 low-stock items.
   It only runs on a database named `skydrop_demo` and wipes it. Re-run it to reset.
6. **Dashboard**: new Vercel project from the same repo, root `apps/dashboard`, env
   `VITE_API_BASE_URL=https://skydrop-demo.duckdns.org` and `VITE_WS_URL=wss://skydrop-demo.duckdns.org/api/v1/ws`
   (copy the exact names/values the staging project uses). Put its URL in `CORS_ORIGINS` in `.env.demo`, then `up -d api-demo`.
7. **Apps**: `eas build -p android --profile demo` in `apps/customer_app` and `apps/hub_app`.

## Logins (OTP is always `123456`)

| Phone | Role | Use in |
| --- | --- | --- |
| `+919999900001` | customer | customer app |
| `+919999900002` | customer (blank account) | customer app |
| `+919999900010` | hub staff, pharmacist, Navrangpura | hub app, dashboard |
| `+919999900020` | dispatcher | dashboard |
| `+919999900030` | admin | dashboard |
| `+919876500001` / `02` / `03` | customers Meena / Arjun / Riya | customer app |

Any other phone also works: the app shows the random code the API returns as `dev_otp`.

## Safety

- Every order and user here is synthetic. Do not enter real personal data.
- Do not point staging apps or the staging dashboard at this API.
- Public means anyone with the URL can log in as admin to the *demo* only. Stop it with
  `docker compose ... --profile demo stop api-demo sim-demo redis-demo` when not testing.
