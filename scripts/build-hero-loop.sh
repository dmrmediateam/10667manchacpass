#!/usr/bin/env bash
# Rebuilds the hero loop from the source film and the twilight photo.
#
#   scripts/build-hero-loop.sh      # needs ffmpeg (libx264, libsvtav1) and python3 + Pillow
#
# Timeline (358 frames = 11.93 s at 30 fps, 0.6 s cross-fades):
#   twilight photo, push-in 1.000 -> 1.035  (90 frames)
#   house aerial      film 68.00 s          (1.35 s)
#   pool              film  7.05 s          (3.90 s)
#   grounds aerial    film 75.85 s          (3.65 s)
#   twilight photo, pull-out 1.035 -> 1.000 (73 frames)
# It opens and closes on the framing of the static hero photo, so the fade-in
# over the photo and the loop point are both invisible.
#
# Each size is written twice: AV1 (*.av1.mp4, sharper at a smaller size, used
# when the browser can decode it) and H.264 (*.mp4, plays everywhere).
#   desktop 1920x1080   phone 608x1080 (the film's native pixels for a 9:16 crop)
set -euo pipefail
cd "$(dirname "$0")/.."

FILM="_intake/Videos/The Life Video.MOV"
PHOTO="public/images/property/front-elevation-dusk.jpg"
OUT="public/videos"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# Photo push-in / pull-out frames, rendered with sub-pixel crops so the slow
# zoom never steps. Args: width height base-zoom x-anchor y-anchor dir
photo_frames() {
  python3 -I - "$PHOTO" "$@" <<'PY'
import os, sys
from PIL import Image
photo, W, H, base, px, py, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), sys.argv[7]
img = Image.open(photo).convert("RGB")
PW, PH = img.size
cw, ch = (PH * W / H, PH) if PW / PH > W / H else (PW, PW * H / W)
def frame(s, path):
    w, h = cw / (base * s), ch / (base * s)
    x, y = (PW - w) * px, (PH - h) * py
    img.transform((W, H), Image.Transform.EXTENT, (x, y, x + w, y + h), Image.Resampling.BICUBIC).save(path)
os.makedirs(f"{out}/in", exist_ok=True); os.makedirs(f"{out}/out", exist_ok=True)
for i in range(90):                      # push-in over 3.00 s
    frame(1 + 0.035 * (i / 90) ** 2, f"{out}/in/{i:03d}.png")
for i in range(73):                      # pull-out over 2.43 s, ends on the photo
    frame(1 + 0.035 * ((72.9 - i) / 72.9) ** 2, f"{out}/out/{i:03d}.png")
PY
}

# build <width> <height> <base zoom> <photo x anchor> <film crop> <stem> <h264 rate> <av1 rate>
build() {
  local W=$1 H=$2 BASE=$3 PX=$4 FILMCROP=$5 STEM=$6 RATE264=$7 RATEAV1=$8
  local D="$TMP/$STEM"
  photo_frames "$W" "$H" "$BASE" "$PX" 0.6 "$D"

  # Everything is written full range (BT.709), like the first version, so the
  # opening frame matches the static photo it fades in over.
  local still="scale=out_color_matrix=bt709:out_range=pc,format=yuv420p,setsar=1,settb=1/30"
  local clip="fps=30,${FILMCROP},scale=$W:$H:flags=lanczos:out_range=pc,format=yuv420p,setsar=1,settb=1/30"
  ffmpeg -hide_banner -loglevel error -y \
    -framerate 30 -i "$D/in/%03d.png" \
    -ss 68.00 -t 1.35 -i "$FILM" \
    -ss 7.05 -t 3.90 -i "$FILM" \
    -ss 75.85 -t 3.65 -i "$FILM" \
    -framerate 30 -i "$D/out/%03d.png" \
    -filter_complex "
      [0:v]$still[a]; [1:v]$clip[b]; [2:v]$clip[c]; [3:v]$clip[d]; [4:v]$still[e];
      [a][b]xfade=transition=fade:duration=0.6:offset=2.40[ab];
      [ab][c]xfade=transition=fade:duration=0.6:offset=3.15[abc];
      [abc][d]xfade=transition=fade:duration=0.6:offset=6.45[abcd];
      [abcd][e]xfade=transition=fade:duration=0.6:offset=9.50,trim=end_frame=358[v]" \
    -map "[v]" -an -c:v ffv1 "$D.mkv"

  local tags=(-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range pc)
  # H.264, two-pass to a fixed size budget; the slow preset spends encode
  # time, not bytes.
  for pass in 1 2; do
    local dest=/dev/null fmt=(-f null)
    [ $pass = 2 ] && dest="$OUT/$STEM.mp4" fmt=(-movflags +faststart)
    ffmpeg -hide_banner -loglevel error -y -i "$D.mkv" -an \
      -c:v libx264 -preset veryslow -tune film -b:v "$RATE264" -pass $pass -passlogfile "$D" \
      -profile:v high -level 4.1 -pix_fmt yuv420p -g 60 "${tags[@]}" "${fmt[@]}" "$dest"
  done
  ffmpeg -hide_banner -loglevel error -y -i "$D.mkv" -an \
    -c:v libsvtav1 -preset 3 -b:v "$RATEAV1" -g 120 -svtav1-params tune=0:rc=1 \
    -pix_fmt yuv420p "${tags[@]}" -movflags +faststart "$OUT/$STEM.av1.mp4" 2>/dev/null
}

build 1920 1080 1.00 0.50 "null"                 hero-loop        2600k 1700k
build  608 1080 1.33 0.55 "crop=608:1080:720:0"  hero-loop-mobile 1000k  650k

ls -l "$OUT"/hero-loop*
