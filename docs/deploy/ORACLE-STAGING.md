# SkyDrop staging on Oracle Cloud (Always Free ARM)

This is the current staging plan and **replaces** the Render/Railway/Upstash notes in
[`docs/deploy.md`](../deploy.md). API + simulator + ML + Redis run on one Oracle Ampere
ARM VM (Ubuntu 24.04, arm64) with Docker Compose + Caddy (HTTPS on a DuckDNS domain).
Database is **Neon**; dashboard is **Vercel**; apps are **EAS** APKs.

No real secret values appear in git. You fill them on the server, in Vercel, in EAS and
in GitHub secrets yourself.

## Where each value goes

| Value | Server `.env.prod` | Vercel | EAS (`eas.json`) | GitHub secrets |
| --- | :---: | :---: | :---: | :---: |
| `API_DOMAIN`, `ACME_EMAIL` | ✓ | | | |
| `REGISTRY`, `IMAGE_TAG` | ✓ | | | |
| `DATABASE_URL`, `DIRECT_DATABASE_URL` (Neon) | ✓ | | | |
| `REDIS_PASSWORD`, `REDIS_URL` | ✓ | | | |
| `JWT_SECRET`, `OTP_PEPPER` (≥32 chars) | ✓ | | | |
| `SMS_PROVIDER=verifynow`, `VERIFYNOW_*` | ✓ | | | |
| `ALLOWED_PHONE_PREFIXES`, `TEST_PHONES=` (empty) | ✓ | | | |
| `ML_SERVICE_TOKEN`, `SIM_SERVICE_TOKEN` | ✓ | | | |
| `CORS_ORIGINS` (Vercel URL + localhost) | ✓ | | | |
| `SENTRY_DSN` (api) | ✓ | | | |
| `VITE_API_BASE_URL` = `https://<API_DOMAIN>/api/v1` | | ✓ | | |
| `VITE_WS_URL` = `wss://<API_DOMAIN>/api/v1/ws` | | ✓ | | |
| `EXPO_PUBLIC_API_BASE_URL` / `EXPO_PUBLIC_WS_URL` | | | ✓ (staging) | |
| `SSH_HOST`, `SSH_USER`, `SSH_KEY` | | | | ✓ |

> WS note: the gateway path is **`/api/v1/ws`** (not `/ws`). Use it in `VITE_WS_URL` and
> `EXPO_PUBLIC_WS_URL`. Do not change the server path.

## Commands, in order

### 1. First-time server setup (once, on a fresh VM)
```bash
ssh ubuntu@<vm-ip> 'bash -s' < deploy/server-setup.sh   # Docker, firewall 80/443, swap, fail2ban, keep-alive cron
# then copy the stack files to the VM:
scp deploy/docker-compose.prod.yml deploy/Caddyfile deploy/deploy.sh ubuntu@<vm-ip>:/opt/skydrop/
ssh ubuntu@<vm-ip> 'chmod +x /opt/skydrop/deploy.sh'
# create the secrets file on the server (never in git):
scp deploy/.env.prod.example ubuntu@<vm-ip>:/opt/skydrop/.env.prod
ssh ubuntu@<vm-ip> 'nano /opt/skydrop/.env.prod && chmod 600 /opt/skydrop/.env.prod'   # fill real values
```
In Neon's SQL editor once: `CREATE EXTENSION IF NOT EXISTS postgis;` (a migration also does this).

### 2. First deploy
Add GitHub repo secrets `SSH_HOST`, `SSH_USER` (`ubuntu`), `SSH_KEY` (private key), then push to
`main` or run the **deploy-staging** workflow. It builds arm64 images, pushes to ghcr, runs
`prisma migrate deploy`, starts the stack and waits for `/ready` (rolls back on failure).

Manual fallback (no CI): on the VM,
```bash
cd /opt/skydrop && git clone <repo> src && cp -r src/* . 2>/dev/null   # or scp the Dockerfiles
IMAGE_TAG=manual docker compose --env-file .env.prod -f docker-compose.prod.yml build
./deploy.sh manual
```

### 3. Seed + staff (Milestone 4)
```bash
cd /opt/skydrop
docker compose --env-file .env.prod -f docker-compose.prod.yml run --rm api npm run seed:staging
docker compose ... run --rm api npm run staff:add -- --phone +91XXXXXXXXXX --role admin --hub hub_01
```

### 4. Dashboard (Vercel)
Import the repo, root `apps/dashboard`. Set `VITE_API_BASE_URL` and `VITE_WS_URL` in Vercel
project settings (not in git). `vercel.json` handles SPA routing. Deploy.

### 5. Apps (EAS)
```bash
cd apps/customer_app && eas build --profile staging --platform android   # APK, channel staging
cd apps/hub_app     && eas build --profile staging --platform android
```
The staging profile's `EXPO_PUBLIC_*` already point at the DuckDNS HTTPS address.

## Operate

```bash
cd /opt/skydrop
COMPOSE="docker compose --env-file .env.prod -f docker-compose.prod.yml"
$COMPOSE logs -f api          # tail logs (JSON; phone numbers masked)
$COMPOSE restart api          # restart one service
$COMPOSE ps                   # status + health
docker stats                  # memory/CPU
./deploy.sh <previous-sha>    # roll back to a known tag (see .deployed_tag)
```

Resize the VM: Oracle console → stop instance → edit shape (OCPU/RAM) → start. The boot
volume and IP are kept.

## Oracle tips
- The shape must show **"Always Free eligible"** (VM.Standard.A1.Flex, ≤4 OCPU / ≤24 GB total free).
- Set a **budget alert at ₹100** (Billing → Budgets) even on Always Free.
- "Out of capacity" on create: retry later or start at 1 OCPU / 6 GB and resize.
- The keep-alive cron (`server-setup.sh`) pings `/health` every 5 min so Oracle never reclaims the VM as idle.
