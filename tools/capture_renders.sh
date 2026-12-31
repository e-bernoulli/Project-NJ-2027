#!/usr/bin/env bash
# Portable headless WebGL verification capture script for 24 Marion Ave 3D Model.
# Captures exterior, Sun Simulator UI, and all 4 zero-parallax Orthographic PDF audits
# into docs/verification/ relative to this project folder.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJ="$(cd "$SCRIPT_DIR/.." && pwd)"
OUT="$PROJ/docs/verification"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PORT="${1:-8438}"

if [[ ! -x "$CHROME" ]]; then
  echo "Error: Google Chrome not found at $CHROME" >&2
  exit 1
fi

mkdir -p "$OUT"
TMP_LOG_DIR="$(mktemp -d /tmp/nj_3d_capture.XXXXXX)"
trap 'kill "${SRV_PID:-}" 2>/dev/null || true; rm -rf "$TMP_LOG_DIR"' EXIT

python3 "$PROJ/serve.py" "$PORT" --no-open > "$TMP_LOG_DIR/server.log" 2>&1 &
SRV_PID=$!

for _ in $(seq 1 20); do
  if curl -sf "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then break; fi
  sleep 0.25
done

VIEWS=(
  "street:verify_front_street.png"
  "rear:verify_rear_decks.png"
  "side:verify_side_cantilever.png"
  "block3x3:verify_block3x3.png"
  "earth:verify_earth.png"
  "map:verify_map.png"
  "sun_ui:verify_sun_ui.png"
  "audit_f0:verify_audit_f0.png"
  "audit_f1:verify_audit_f1.png"
  "audit_f2:verify_audit_f2.png"
  "audit_f3:verify_audit_f3.png"
  "audit_ef:verify_audit_elev_front.png"
  "audit_er:verify_audit_elev_rear.png"
  "audit_eright:verify_audit_elev_right.png"
  "audit_eleft:verify_audit_elev_left.png"
)

for item in "${VIEWS[@]}"; do
  v="${item%%:*}"
  f="${item##*:}"
  udir="$TMP_LOG_DIR/profile_${v}"
  echo "Capturing ?view=${v}&snap=1 -> docs/verification/${f}"
  "$CHROME" \
    --headless=new \
    --user-data-dir="$udir" \
    --no-first-run --no-default-browser-check \
    --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader \
    --enable-webgl --ignore-gpu-blocklist \
    --window-size=1440,920 \
    --virtual-time-budget=3200 \
    --screenshot="$OUT/$f" \
    "http://127.0.0.1:$PORT/?view=${v}&snap=1" 2>> "$TMP_LOG_DIR/chrome.log"
  rm -rf "$udir"
done

ls -lh "$OUT"/verify_*.png
