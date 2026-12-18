#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export IMAGE_TAG="${1:?Pass a release commit SHA}"
args=(--env-file .env.prod)
services=(api ml sim)
if [[ -f .env.demo ]]; then
  args+=(--env-file .env.demo --profile demo)
fi
compose() { docker compose "${args[@]}" -f docker-compose.prod.yml "$@"; }
compose config -q
previous=$(cat .deployed_tag 2>/dev/null || echo latest)
compose pull "${services[@]}"
compose run --rm --no-deps caddy caddy validate --config /etc/caddy/Caddyfile
compose run --rm --no-deps api npx prisma migrate deploy
if [[ -f .env.demo ]]; then
  compose run --rm --no-deps api-demo npx prisma migrate deploy
fi
start() {
  compose up -d --no-build --wait --wait-timeout 180 &&
  compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile &&
  curl -fsS --retry 5 --retry-all-errors --max-time 12 https://skydrop-api.duckdns.org/api/v1/ready
}
if ! start; then
  echo "Health check failed, restoring images $previous"
  export IMAGE_TAG="$previous"
  start
  exit 1
fi
echo "$IMAGE_TAG" > .deployed_tag
echo "Deployed $IMAGE_TAG"
