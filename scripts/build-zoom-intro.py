#!/usr/bin/env python3
"""Renders the hero's opening zoom: the continental U.S. down to the house.

    python3 -I scripts/build-zoom-intro.py <cache dir>    # then scripts/build-zoom-intro.sh encodes

Imagery is public domain: USGS The National Map "USGSImageryOnly" (NASA Blue
Marble at continental scale, USDA NAIP aerials up close) and, for the regional
scales where that mosaic has holes and broken tiles around the lakes, NASA
GIBS's Landsat WELD true-colour mosaic, blended in and out. The last ~2.5 s
dissolve into our own drone top-down (aerial-top-down.jpg), then into the
first frame of the hero loop, so the loop takes over without a seam.

Timeline at 30 fps (240 frames, 8.0 s):
  0.0-0.4  hold on the U.S.
  0.4-5.4  zoom in (log-eased); from 2.9 s the view turns 90 deg clockwise to
           match the drone's heading (north is to the right in that shot)
  4.3-5.2  the drone shot resolves in over the aerials (soft-edged; they blur below ~400 m)
  5.4-8.0  slow push-in on the drone shot, easing the house left of centre
  7.1-8.0  dissolve drone -> first frame of the hero loop
"""
import math
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = sys.argv[1]
os.makedirs(f"{CACHE}/sat", exist_ok=True)
os.makedirs(f"{CACHE}/desktop", exist_ok=True)
os.makedirs(f"{CACHE}/mobile", exist_ok=True)

FPS = 30
N = 240
OW, OH = 1920, 1080
MW = 608  # phone cut, 608x1080
R = 6378137


def merc(lon, lat):
    return math.radians(lon) * R, math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) * R


# The house (roof centre), and where the first frame is centred.
HOUSE = merc(-90.92407040518, 30.350599675516)
HOUSE = (HOUSE[0] - 65.6 + 68, HOUSE[1] - 131.25 - 12)
US = merc(-97.5, 38.5)

W0 = 6.2e6  # frame width in mercator metres at the start (the lower 48)
W1 = 125.0  # frame width when the zoom lands on the drone shot (it spans ~131 m)
W2 = 95.0  # width at the end of the push-in

# Drone photo: north is to the right; the roof centre sits at (1170, 460);
# about 14.7 px per mercator metre.
DRONE = Image.open(f"{ROOT}/public/images/aerial/aerial-top-down.jpg").convert("RGB")
DRONE_HOUSE = (1170.0, 460.0)
DRONE_PPM = 14.7
DW, DH = DRONE.size


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def camera(i):
    """Width (mercator m), rotation (deg, clockwise) and the house's position on screen."""
    t = i / FPS
    if t < 5.4:
        u = smooth((t - 0.4) / 5.0)
        w = math.exp(math.log(W0) + (math.log(W1) - math.log(W0)) * u)
    else:
        w = W1 + (W2 - W1) * smooth((t - 5.4) / 2.6)
    rot = 90 * smooth((t - 2.9) / 2.5)
    # Early on, keep the U.S. centred; the house drifts to centre as we close in.
    f = (w / W0) ** 1.15
    ox, oy = (US[0] - HOUSE[0]) * f, (US[1] - HOUSE[1]) * f  # camera centre minus house, metres
    ppm = OW / w
    # Late on, slide the house to where it sits in the drone photo.
    g = smooth((t - 4.0) / 1.4)
    hx = (1 - g) * -ox * ppm + g * (DRONE_HOUSE[0] - OW / 2)  # house offset from screen centre, px
    hy = (1 - g) * oy * ppm + g * (DRONE_HOUSE[1] - OH / 2)
    # During the push-in, ease the house left of centre, clear of the hero's form card,
    # without letting the crop run off the drone photo's right edge.
    if t > 5.4:
        u = smooth((t - 5.4) / 2.6)
        k = DRONE_PPM / ppm
        hx = max(hx + (-40 - hx) * u, OW / 2 - (DW - DRONE_HOUSE[0] - 4) / k)
    return w, rot, hx, hy


def sat_bbox(i):
    w, rot, hx, hy = camera(i)
    ppm = OW / w
    a = math.radians(rot)
    wx = hx * math.cos(a) - hy * math.sin(a)
    wy = hx * math.sin(a) + hy * math.cos(a)
    cx, cy = HOUSE[0] - wx / ppm, HOUSE[1] + wy / ppm
    half = 2240 / ppm / 2
    return cx - half, cy - half, cx + half, cy + half


def sat_path(i):
    """Cached by view, so a timeline change only downloads the views it adds."""
    key = "_".join(f"{v:.1f}" for v in sat_bbox(i))
    return f"{CACHE}/sat/{key}.jpg"


def sat_request(i):
    """Fetch a square north-up image big enough to rotate and crop to the frame."""
    path = sat_path(i)
    if not os.path.exists(path):
        x0, y0, x1, y1 = sat_bbox(i)
        url = (
            "https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export"
            f"?bbox={x0},{y0},{x1},{y1}&bboxSR=3857&imageSR=3857&size=2240,2240&format=jpg&f=image"
        )
        tmp = path + ".part"
        subprocess.run(
            ["curl", "-sf", "--retry", "6", "--retry-all-errors", "--retry-delay", "2", "-o", tmp, url], check=True
        )
        os.replace(tmp, path)
    return path


def ramp(v, a, b):
    """0 at a, 1 at b (either direction), smoothed."""
    return smooth((v - a) / (b - a))


def landsat_weight(i):
    lw = math.log(camera(i)[0])
    return min(ramp(lw, math.log(2.3e6), math.log(1.25e6)), ramp(lw, math.log(40e3), math.log(85e3)))


def landsat_path(i):
    key = "_".join(f"{v:.1f}" for v in sat_bbox(i))
    return f"{CACHE}/sat/landsat_{key}.jpg"


def gibs(i, layer, time, path):
    if not os.path.exists(path):
        bbox = ",".join(f"{v:.1f}" for v in sat_bbox(i))
        url = (
            "https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0"
            f"&LAYERS={layer}&STYLES=&CRS=EPSG:3857"
            f"&BBOX={bbox}&WIDTH=2240&HEIGHT=2240&FORMAT=image/jpeg" + (f"&TIME={time}" if time else "")
        )
        tmp = path + ".part"
        subprocess.run(
            ["curl", "-sf", "--retry", "6", "--retry-all-errors", "--retry-delay", "2", "-o", tmp, url], check=True
        )
        with open(tmp, "rb") as f:
            if f.read(2) != b"\xff\xd8":
                raise RuntimeError(f"GIBS returned an error for frame {i}")
        os.replace(tmp, path)
    return path


# Landsat has no data over open water; there we show Blue Marble (also NASA, public domain).
WATER_FILL_ABOVE = 150e3  # frame widths where open water can be in shot


def landsat_request(i):
    gibs(i, "Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual", "2000-12-01", landsat_path(i))
    if camera(i)[0] > WATER_FILL_ABOVE:
        gibs(i, "BlueMarble_ShadedRelief_Bathymetry", None, landsat_path(i).replace("landsat_", "marble_"))


def landsat_image(i):
    img = Image.open(landsat_path(i)).convert("RGB")
    if camera(i)[0] > WATER_FILL_ABOVE:
        marble = Image.open(landsat_path(i).replace("landsat_", "marble_")).convert("RGB").resize(img.size)
        # Near-black = no data. Grow the mask a little and feather it so the seam disappears.
        mask = img.convert("L").point(lambda v: 255 if v < 22 else 0)
        mask = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(6))
        img = Image.composite(marble, img, mask)
    return img


def sat_frame(i):
    _, rot, _, _ = camera(i)
    lw = landsat_weight(i)
    if lw >= 1:
        img = landsat_image(i)
    else:
        img = Image.open(sat_path(i)).convert("RGB")
        if lw > 0:
            img = Image.blend(img, landsat_image(i), lw)
    img = img.rotate(-rot, resample=Image.Resampling.BICUBIC)  # PIL rotates counter-clockwise
    s = img.size[0]
    return img.crop(((s - OW) // 2, (s - OH) // 2, (s - OW) // 2 + OW, (s - OH) // 2 + OH))


def drone_frame(i):
    """The drone shot placed on screen, and a soft-edged mask of where it lands."""
    w, _, hx, hy = camera(i)
    k = DRONE_PPM / (OW / w)  # drone px per screen px
    cx = DRONE_HOUSE[0] - hx * k  # screen centre in drone pixels
    cy = DRONE_HOUSE[1] - hy * k
    box = (cx - OW / 2 * k, cy - OH / 2 * k, cx + OW / 2 * k, cy + OH / 2 * k)
    img = DRONE.transform((OW, OH), Image.Transform.EXTENT, box, Image.Resampling.BICUBIC)
    # Footprint of the photo on screen, inset and feathered so no hard edge shows.
    x0, y0 = (0 - box[0]) / k, (0 - box[1]) / k
    x1, y1 = (DW - box[0]) / k, (DH - box[1]) / k
    feather = 60
    mask = Image.new("L", (OW, OH), 0)
    ImageDraw.Draw(mask).rectangle((x0 + feather, y0 + feather, x1 - feather, y1 - feather), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather / 2))
    if x0 <= 0 and y0 <= 0 and x1 >= OW and y1 >= OH:
        mask = Image.new("L", (OW, OH), 255)  # fills the frame: no feather needed
    return img, mask


def zoom_blur(img, i):
    """Light motion blur along the zoom, as a camera with a 90-degree shutter would record it.
    Besides looking right, it strips the fast-moving fine detail that video encoders smear."""
    r = camera(i - 0.5)[0] / camera(i + 0.5)[0]  # scale change across one frame
    if r < 1.02:
        return img
    _, _, hx, hy = camera(i)
    cx, cy = OW / 2 + hx, OH / 2 + hy
    n = min(6, 2 + int((r - 1) * 30))
    acc = None
    for j in range(n):
        s = r ** (j / (n - 1) * 0.25)  # scales across a quarter of the frame interval, inward only (no black edges)
        w, h = OW / s, OH / s
        box = (cx - cx / s, cy - cy / s, cx - cx / s + w, cy - cy / s + h)
        layer = img.transform((OW, OH), Image.Transform.EXTENT, box, Image.Resampling.BILINEAR)
        acc = layer if acc is None else Image.blend(acc, layer, 1 / (j + 1))
    return acc


def first_frame(video, path):
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-i", video, "-frames:v", "1", "-update", "1", path], check=True
    )
    return Image.open(path).convert("RGB")


print("fetching imagery…", flush=True)
need = list({sat_path(i): i for i in range(N) if i / FPS < 5.4}.values())  # one fetch per distinct view
with ThreadPoolExecutor(4) as pool:
    list(pool.map(sat_request, need))
    list(pool.map(landsat_request, [i for i in need if landsat_weight(i) > 0]))

END_D = first_frame(f"{ROOT}/public/videos/hero-loop.mp4", f"{CACHE}/end-desktop.png")
END_M = first_frame(f"{ROOT}/public/videos/hero-loop-mobile.mp4", f"{CACHE}/end-mobile.png")

print("rendering…", flush=True)
for i in range(N):
    t = i / FPS
    a_drone = smooth((t - 4.3) / 0.9)
    a_end = smooth((t - 7.1) / 0.9)
    if a_drone > 0:
        drone, mask = drone_frame(i)
    if a_drone < 1 or mask.getextrema()[0] < 255:
        frame = zoom_blur(sat_frame(i), i)
        if a_drone > 0:
            frame = Image.composite(drone, frame, mask.point(lambda v: int(v * a_drone)))
    else:
        frame = drone
    _, _, hx, _ = camera(i)
    # Phone cut follows the house across the frame.
    mx = int(round(min(OW - MW, max(0, OW / 2 + hx - MW / 2))))
    mobile = frame.crop((mx, 0, mx + MW, OH))
    if a_end > 0:
        frame = Image.blend(frame, END_D, a_end)
        mobile = Image.blend(mobile, END_M, a_end)
    frame.save(f"{CACHE}/desktop/{i:03d}.png")
    mobile.save(f"{CACHE}/mobile/{i:03d}.png")
print("done", flush=True)
