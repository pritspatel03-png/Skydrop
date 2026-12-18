#!/usr/bin/env bash
# S6-DA-01: build the fixed demo dump (run occasionally, not on demo day).
# Builds skydrop_demo from seed 42, precomputes ML insight rows, stamps a
# data_version, and writes a compressed pg_dump that `make demo-reset` restores
# fast. ML precompute is best-effort: if the Python ML env isn't set up the dump
# still builds (insights just stay empty, still deterministic).
#
# Usage: bash scripts/demo/build-dump.sh [data_version]
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"
DATA_VERSION="${1:-2027.02.1}"
OUT="data/demo/skydrop_demo.dump"
HOST_URL="postgresql://skydrop:skydrop@localhost:55432/skydrop_demo"
DC=(docker compose)
DBX=("${DC[@]}" exec -T db)
PSQL=("${DBX[@]}" psql -v ON_ERROR_STOP=1 -U skydrop)

echo "[build-dump] (re)creating skydrop_demo…"
"${PSQL[@]}" -d postgres -c "DROP DATABASE IF EXISTS skydrop_demo WITH (FORCE);" >/dev/null
"${PSQL[@]}" -d postgres -c "CREATE DATABASE skydrop_demo;" >/dev/null

echo "[build-dump] applying migrations…"
( cd services/api && DATABASE_URL="$HOST_URL" DIRECT_DATABASE_URL="$HOST_URL" npx prisma migrate deploy ) || { echo "[build-dump] migrate failed"; exit 1; }

echo "[build-dump] seeding (seed 42 + demo extras)…"
DATABASE_URL="$HOST_URL" DIRECT_DATABASE_URL="$HOST_URL" npm run --silent seed -w services/api -- --demo-reset || { echo "[build-dump] seed failed"; exit 1; }

echo "[build-dump] precomputing ML insights (best-effort)…"
PY=".venv/Scripts/python"; [[ -x "$PY" ]] || PY=".venv/bin/python"; [[ -x "$PY" ]] || PY="python"
if DATABASE_URL="$HOST_URL" "$PY" ml/jobs/run_nightly.py --jobs hotspots,demand; then
  echo "[build-dump] ML insights precomputed."
else
  echo "[build-dump] WARNING: ML precompute skipped/failed — dump will have empty insight tables."
fi

echo "[build-dump] stamping data_version=$DATA_VERSION…"
"${PSQL[@]}" -d skydrop_demo -c \
  "INSERT INTO meta(key,value,\"updatedAt\") VALUES ('data_version','$DATA_VERSION',now())
   ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, \"updatedAt\"=now();" >/dev/null

echo "[build-dump] writing $OUT…"
mkdir -p data/demo
"${DBX[@]}" pg_dump -Fc --no-owner --no-privileges -U skydrop skydrop_demo > "$OUT" || { echo "[build-dump] pg_dump failed"; exit 1; }
echo "[build-dump] done: $OUT ($(du -h "$OUT" | cut -f1)), data_version=$DATA_VERSION"
