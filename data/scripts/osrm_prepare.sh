#!/usr/bin/env bash
# S3-ML-07: build the self-hosted OSRM graph for Ahmedabad.
#
# Downloads the Geofabrik western-zone (Gujarat) extract, crops it to the
# Ahmedabad bbox to keep RAM/disk low, then runs the OSRM MLD toolchain with the
# car profile (our two-wheeler proxy). Output: data/osrm/ahmedabad.osrm* , served
# by the `osrm` service in docker-compose.
#
# Re-runnable: skips the download if the pbf is already present (use --fresh to
# force). Needs Docker. Run from the repo root:  bash data/scripts/osrm_prepare.sh
set -euo pipefail

OUT_DIR="data/osrm"
PBF_URL="https://download.geofabrik.de/asia/india/western-zone-latest.osm.pbf"
REGION_PBF="$OUT_DIR/western-zone.osm.pbf"
CITY_PBF="$OUT_DIR/ahmedabad.osm.pbf"
# Ahmedabad bbox: minlng,minlat,maxlng,maxlat (covers the city + airport + margin).
BBOX="72.45,22.90,72.75,23.20"
OSRM_IMAGE="osrm/osrm-backend"

mkdir -p "$OUT_DIR"
[ "${1:-}" = "--fresh" ] && rm -f "$REGION_PBF" "$CITY_PBF"

# On Git Bash, MSYS rewrites /container/paths into host paths; turn that off for
# the docker calls and mount the host dir in Windows form (pwd -W). Both are
# no-ops on Linux/macOS, where pwd -W fails and we fall back to pwd.
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL='*'
HOST_OSRM="$(pwd -W 2>/dev/null || pwd)/$OUT_DIR"

if [ ! -f "$REGION_PBF" ]; then
  echo ">> downloading western-zone extract (~400 MB)…"
  curl -fL --retry 3 -o "$REGION_PBF" "$PBF_URL"
fi

echo ">> cropping to Ahmedabad bbox $BBOX …"
# osmium-tool via a throwaway debian container (no extra image to trust/pin).
docker run --rm -v "$HOST_OSRM:/work" -w /work debian:bookworm-slim bash -c \
  "apt-get update -qq && apt-get install -y -qq osmium-tool >/dev/null && \
   osmium extract -b $BBOX western-zone.osm.pbf -o ahmedabad.osm.pbf --overwrite"

echo ">> osrm-extract / partition / customize (car profile)…"
docker run --rm -v "$HOST_OSRM:/data" "$OSRM_IMAGE" \
  osrm-extract -p /opt/car.lua /data/ahmedabad.osm.pbf
docker run --rm -v "$HOST_OSRM:/data" "$OSRM_IMAGE" \
  osrm-partition /data/ahmedabad.osrm
docker run --rm -v "$HOST_OSRM:/data" "$OSRM_IMAGE" \
  osrm-customize /data/ahmedabad.osrm

echo ">> done. disk use:" && du -sh "$OUT_DIR"/ahmedabad.osrm* | tail -1
echo ">> start routing with:  docker compose up -d osrm"
