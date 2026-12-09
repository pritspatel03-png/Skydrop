# Deploy (staging)

> **Current plan:** staging now runs on Oracle Cloud + Neon + Vercel — see
> [`docs/deploy/ORACLE-STAGING.md`](deploy/ORACLE-STAGING.md). The Render/Railway/Upstash
> notes below are kept for reference only.

Prepare files and instructions only — no accounts are created here. Keep the monthly cost near Rs 0.

Secrets live **only** in each host's secret settings, never in git. `gitleaks` (CI `secrets.yml`) blocks accidental commits.

## Services and hosts

| Part | Host | Notes |
| --- | --- | --- |
| API | Render or Railway (Docker) | Build from `services/api/Dockerfile`. Port 8000. |
| ML service | Render or Railway (Docker) | `services/ml/Dockerfile`. Keep internal (no public URL); only the API calls it with `X-Service-Token`. |
| Simulator | Render or Railway (Docker) | `services/simulator/Dockerfile`. Needs `REDIS_URL`, `SIM_SERVICE_TOKEN`. |
| Postgres + PostGIS | Neon or Supabase | Enable PostGIS: `CREATE EXTENSION IF NOT EXISTS postgis;` (the first migration also does this). |
| Redis | Upstash (free tier) | Use the `rediss://` URL as `REDIS_URL`. |
| Dashboard | Vercel or Netlify | Build `apps/dashboard`. Set `VITE_API_BASE_URL` to the staging API URL. |

## API deploy settings

- **Build:** Docker, context = repo root, dockerfile = `services/api/Dockerfile`.
- **Pre-start / release command (run migrations before the new version serves):**
  ```bash
  npx prisma migrate deploy --schema services/api/prisma/schema.prisma
  ```
- **Start:** the image runs the API; for production prefer `npm run build -w services/api && npm run start -w services/api`.
- **Env (host secret settings):** `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `OTP_PEPPER`, `ML_SERVICE_URL`, `ML_SERVICE_TOKEN`, `SIM_SERVICE_TOKEN`, `CORS_ORIGINS` (the dashboard's deployed origin), and the Stripe keys when Sprint 5 lands.

## Checks (S0-DO-05 acceptance)

1. Merge to `main` triggers the host's auto-deploy; API and dashboard live within ~10 minutes.
2. `https://<staging-api>/api/v1/health` returns `ok` from a phone on mobile data.
3. No secrets in the repo (gitleaks passes).

## Apps (EAS) — S0-DO-06

See each app's README. `eas.json` profiles: `development` (dev client, internal), `preview` (APK, internal), `production` (AAB). Package ids `com.skydrop.customer`, `com.skydrop.hub`. OTA JS updates: `eas update --branch preview`.
