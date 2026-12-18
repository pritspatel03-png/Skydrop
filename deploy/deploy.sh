#!/usr/bin/env bash
# Deploy one image tag to the VM. Run from /opt/skydrop (compose.prod.yml,
# Caddyfile and .env.prod live here). CI calls: ./deploy.sh <git-sha>.
# Manual fallback: git pull on the VM, then `./deploy.sh` with build (see below).
set -euo pipefail
cd "$(dirname "$0")"

COMPOSE="docker compose --env-file .env.prod -f docker-compose.prod.yml"
# Demo stack (fake data, fixed OTP) comes up only when .env.demo exists on the VM.
if [ -f .env.demo ]; then
  COMPOSE="docker compose --env-file .env.prod --env-file .env.demo --profile demo -f docker-compose.prod.yml"
fi
NEW_TAG="${1:-latest}"
PREV_TAG="$(cat .deployed_tag 2>/dev/null || echo latest)"

export IMAGE_TAG="$NEW_TAG"
echo "==> pulling images @ $NEW_TAG (rollback target: $PREV_TAG)"
$COMPOSE pull || { echo "pull failed; for the manual fallback run: IMAGE_TAG=$NEW_TAG $COMPOSE build"; exit 1; }

echo "==> running DB migrations (uses DIRECT_DATABASE_URL)"
$COMPOSE run --rm api npx prisma migrate deploy

if [ -f .env.demo ]; then
  echo "==> running DB migrations on the demo database"
  $COMPOSE run --rm api-demo npx prisma migrate deploy
fi

echo "==> starting services"
$COMPOSE up -d

echo "==> waiting for /ready"
CID="$($COMPOSE ps -q api)"
ok=0
for _ in $(seq 1 30); do
  if docker exec "$CID" node -e "fetch('http://localhost:8000/api/v1/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" 2>/dev/null; then ok=1; break; fi
  sleep 3
done

if [ "$ok" -ne 1 ]; then
  echo "!! readiness failed — rolling back to $PREV_TAG"
  export IMAGE_TAG="$PREV_TAG"
  $COMPOSE up -d
  exit 1
fi

echo "$NEW_TAG" > .deployed_tag
echo "==> deployed $NEW_TAG"
# shortcut: ghcr retains tags for rollback; old local images are not GC'd here.
# When disk gets tight: docker image prune -f (keep the tag in .deployed_tag).
