#!/bin/sh
# Builds public/files/10667-manchac-pass-floor-plan.pdf:
#   page 1  the colour-coded plan, printed from app/floor-plan/print (edit floorPlan in site.config.ts)
#   page 2  PCG's detailed A100 plan, flattened (assets/floor-plan-detailed.pdf)
# Run after `npm run build`; needs Google Chrome and Xcode's swift.
# To redo page 2 from PCG's markup: swift scripts/render-pdf.swift <markup.pdf> /tmp/hi 2.7777778
#   then python3 -I scripts/edit-detailed-floor-plan.py /tmp/hi-0.png /tmp/edited.png and save as a 200 dpi PDF.
set -e
cd "$(dirname "$0")/.."
PORT=3479
TMP=$(mktemp -d)
npx next start -p "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER; rm -rf "$TMP"' EXIT
sleep 4
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf="$TMP/wings.pdf" "http://localhost:$PORT/floor-plan/print"
swift scripts/merge-pdf.swift public/files/10667-manchac-pass-floor-plan.pdf "$TMP/wings.pdf" assets/floor-plan-detailed.pdf
