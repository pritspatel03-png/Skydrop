#!/usr/bin/env bash
set -euo pipefail
out="${2:?}/.vercel/output"
mkdir -p "$out/static"
case "$1" in
  dashboard)
    cp -R apps/dashboard/dist/. "$out/static/"
    echo '{"version":3,"routes":[{"handle":"filesystem"},{"src":"/(.*)","dest":"/index.html"}]}' > "$out/config.json"
    ;;
  website)
    cp apps/website/index.html "$out/static/"
    echo '{"version":3}' > "$out/config.json"
    ;;
  *) exit 2 ;;
esac
test -s "$out/static/index.html"
printf '%s\n' "${3:?}" > "$out/static/revision.txt"
