#!/usr/bin/env bash
set -euo pipefail

PORT=4173
TMP_DIR="$(mktemp -d)"
SERVER_PID=""

cleanup() {
  if [[ -n "$SERVER_PID" ]]; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

./node_modules/.bin/vite preview --port "$PORT" --strictPort >"$TMP_DIR/preview.log" 2>&1 &
SERVER_PID=$!

READY=0
for _ in $(seq 1 30); do
  if curl --fail --silent --show-error "http://127.0.0.1:$PORT/" >"$TMP_DIR/index.html" 2>/dev/null; then
    READY=1
    break
  fi
  sleep 0.5
done

if [[ "$READY" != "1" ]]; then
  cat "$TMP_DIR/preview.log"
  echo "Preview server did not become ready." >&2
  exit 1
fi

grep -q "YARO CHESS" "$TMP_DIR/index.html"
mapfile -t ASSETS < <(grep -oE '/assets/[^" ]+' "$TMP_DIR/index.html" | sort -u)
if [[ "${#ASSETS[@]}" -lt 2 ]]; then
  echo "Expected built JavaScript and CSS assets in production HTML." >&2
  exit 1
fi
for asset in "${ASSETS[@]}"; do
  curl --fail --silent --show-error "http://127.0.0.1:$PORT$asset" >/dev/null
done
for path in /manifest.webmanifest /sw.js /icons/yaro-chess.svg; do
  curl --fail --silent --show-error "http://127.0.0.1:$PORT$path" >/dev/null
done

curl --fail --silent --show-error "http://127.0.0.1:$PORT/sw.js" >"$TMP_DIR/sw.js"
grep -q "yaro-chess-shell-v37" "$TMP_DIR/sw.js"
grep -q 'href="/yaro-cinematic.css"' "$TMP_DIR/index.html"

echo "YARO CHESS production smoke test passed: HTML, JS, CSS, manifest, service worker and app icon are served."
