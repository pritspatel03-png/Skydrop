#!/usr/bin/env bash
# Installed as the forced command of a dedicated, restricted staging SSH key.
set -euo pipefail
umask 077
cd /opt/skydrop/deploy
exec 9>.release.lock
flock -w 300 9
sha=${SSH_ORIGINAL_COMMAND:-}
[[ $sha =~ ^[0-9a-f]{40}$ ]] || exit 2
repo=pritspatel03-png/Skydrop
head=$(curl -fsSL --retry 3 -H 'Accept: application/vnd.github.sha' "https://api.github.com/repos/$repo/commits/main")
[[ $head == "$sha" ]] || { echo "Refusing stale or non-main release"; exit 1; }

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export DOCKER_CONFIG="$tmp"
docker login ghcr.io -u pritspatel03-png --password-stdin
# Only checked-in release files, from the exact commit. Never overwrite VM secrets.
curl -fsSL --retry 3 "https://codeload.github.com/$repo/tar.gz/$sha" |
  tar -xz -C "$tmp" --strip-components=2 "Skydrop-$sha/deploy/"{Caddyfile,docker-compose.prod.yml,deploy.sh}
mkdir "$tmp/old"
cp Caddyfile docker-compose.prod.yml deploy.sh "$tmp/old/"
cp "$tmp"/{Caddyfile,docker-compose.prod.yml,deploy.sh} .
chmod 755 deploy.sh
if ! ./deploy.sh "$sha"; then
  cp "$tmp/old/"* .
  docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T caddy caddy reload --config /etc/caddy/Caddyfile || true
  exit 1
fi
