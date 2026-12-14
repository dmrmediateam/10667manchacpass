#!/bin/sh
# Prints app/floor-plan/print to public/files/10667-manchac-pass-floor-plan.pdf.
# Run after `npm run build`; needs Google Chrome. Edit the plan in site.config.ts (floorPlan).
set -e
cd "$(dirname "$0")/.."
PORT=3479
npx next start -p "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 4
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=public/files/10667-manchac-pass-floor-plan.pdf "http://localhost:$PORT/floor-plan/print"
