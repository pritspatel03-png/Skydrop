# SkyDrop release procedure

GitHub Actions runs the SkyDrop CI and deployment workflow on pull requests, main, feature branches and codex branches. Only main can release. Use Run workflow on main to repeat a release. Retry failed jobs to avoid rebuilding successful mobile apps.

## Staging

The active deployment directory is /opt/skydrop/deploy. Older Oracle bootstrap examples describe a different layout. Keep .env.prod on the VM and .env.demo separate and optional. Never run a seed or reset as part of a release.

- CI builds ARM64 API, ML and simulator images. Main publishes SHA tags to GHCR. Image publication alone does not switch traffic.
- The release waits for tests, secret scanning and all three images. The VM checks main, obtains the matching Compose files, validates Caddy, applies migrations, starts services and verifies readiness. A startup failure restores the previous image tag. Migrations are forward-only and must be compatible with the previous images.
- GitHub builds the dashboard against https://skydrop-api.duckdns.org and publishes it and the website to the existing Vercel projects. Check /revision.txt on each public host. The projects use apps/dashboard and apps/website as their respective roots.
- Mobile changes, release workflow changes and manual runs build both Android staging APKs using EAS internal distribution. Build links appear in Actions and Expo. Store submission is separate.

## Credentials

Set repository Actions secrets VERCEL_TOKEN for the SkyDrop team and EXPO_TOKEN for both EAS projects. The VM uses a dedicated SSH key in STAGING_DEPLOY_KEY and verified host records in STAGING_KNOWN_HOSTS. Its authorized_keys entry begins with `restrict,command="/opt/skydrop/deploy/receive.sh"`. Install deploy/receive.sh manually as mode 700 when provisioning the VM or updating the receiver. It accepts only the current main SHA. Registry authentication uses the job's read-only package token and a temporary Docker config.

## Recovery

Check the server job and docker compose status first. If a bad release passes health checks, revert the change on main to rebuild and redeploy. For urgent web rollback, promote the previous known-good Vercel deployment. If a database migration fails, resolve it before retrying. Restoring an image does not undo schema changes.
