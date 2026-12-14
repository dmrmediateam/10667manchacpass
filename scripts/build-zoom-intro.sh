#!/usr/bin/env bash
# Builds the hero intro (the zoom from the whole U.S. down to the house).
#   scripts/build-zoom-intro.sh [cache dir]   # needs ffmpeg (libx264, libsvtav1), python3 + Pillow, curl
# Frames come from scripts/build-zoom-intro.py; satellite downloads are cached in the cache dir,
# so re-runs only re-render. Rebuild after the hero loop changes (the intro ends on its first frame).
set -euo pipefail
cd "$(dirname "$0")/.."
CACHE=${1:-_intake/zoom-cache}
OUT=public/videos
python3 -I scripts/build-zoom-intro.py "$CACHE"

enc() { # <frames dir> <stem> <h264 rate> <av1 rate>
  local IN="$CACHE/$1/%03d.png" STEM=$2
  local vf="scale=out_color_matrix=bt709:out_range=pc,format=yuv420p,setsar=1"
  local tags=(-color_range pc -colorspace bt709 -color_primaries bt709 -color_trc bt709)
  ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$IN" -vf "$vf" -c:v libx264 -preset slow \
    -b:v "$3" -pass 1 -passlogfile "$CACHE/$STEM" -an -f mp4 /dev/null
  ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$IN" -vf "$vf" -c:v libx264 -preset slow \
    -b:v "$3" -pass 2 -passlogfile "$CACHE/$STEM" "${tags[@]}" -movflags +faststart -an "$OUT/$STEM.mp4"
  ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$IN" -vf "$vf" -c:v libsvtav1 -preset 4 \
    -b:v "$4" "${tags[@]}" -movflags +faststart -an "$OUT/$STEM.av1.mp4"
}
enc desktop zoom-intro 3600k 2000k
enc mobile zoom-intro-mobile 1300k 750k
ls -la "$OUT"/zoom-intro*
