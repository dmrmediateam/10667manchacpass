"""Apply Dec 16 edits to PCG's cleaned A100 floor plan.

Coordinates are given in the 1.5x render space (20.25 px per foot) and scaled
to the 200 dpi working image (37.5 px per foot).
"""
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
K = 7200 / 3888  # 1.5x space -> 200 dpi
FT = 20.25 * K   # px per foot at 200 dpi
d = ImageDraw.Draw(im)
BLACK, WHITE = (0, 0, 0), (255, 255, 255)
FN = "/System/Library/Fonts/Supplemental/Arial Narrow.ttf"
FB = "/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf"


def P(x, y):
    return (round(x * K), round(y * K))


def font(sz, bold=False):
    return ImageFont.truetype(FB if bold else FN, round(sz * K))


def rect(x0, y0, x1, y1, fill=None, outline=None, w=1):
    d.rectangle([P(x0, y0), P(x1, y1)], fill=fill, outline=outline, width=w)


def line(x0, y0, x1, y1, w=2, fill=BLACK):
    d.line([P(x0, y0), P(x1, y1)], fill=fill, width=w)


def dashed(x0, y0, x1, y1, dash=10, gap=7, w=2):
    import math
    L = math.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    t = 0.0
    while t < L:
        e = min(t + dash, L)
        line(x0 + ux * t, y0 + uy * t, x0 + ux * e, y0 + uy * e, w)
        t = e + gap


def text(x, y, s, sz=11, bold=False, anchor="mm"):
    d.text(P(x, y), s, font=font(sz, bold), fill=BLACK, anchor=anchor)


def vtext(x, y, s, sz=11, bold=False):
    f = font(sz, bold)
    bb = d.textbbox((0, 0), s, font=f)
    w, h = bb[2] - bb[0] + 8, bb[3] - bb[1] + 10
    t = Image.new("RGBA", (w, h), (255, 255, 255, 0))
    ImageDraw.Draw(t).text((4, 4 - bb[1]), s, font=f, fill=BLACK)
    t = t.rotate(90, expand=True)
    cx, cy = P(x, y)
    im.paste(t, (cx - t.width // 2, cy - t.height // 2), t)


def wall_box(L, T, R, B, th):
    """Double-line wall outline (outer + inner)."""
    rect(L, T, R, B, outline=BLACK, w=3)
    rect(L + th, T + th, R - th, B - th, outline=BLACK, w=2)


# ---------------------------------------------------------------- closet
L, R = 2942, 3328          # outer face of wing (19'-0")
BATH = 600                 # top of the existing bath wall
T = 605 - 14 * 20.25       # 14'-0" out from the bath wall
TH = 10                    # ~6" wall
rect(2934, T - 14, 3336, BATH - 2, fill=WHITE)
# walls (left, top, right); bottom is the existing bath wall
for (a, b, c, e) in [(L, T, L + TH, BATH), (L, T, R, T + TH), (R - TH, T, R, BATH)]:
    rect(a, b, c, e, fill=WHITE, outline=BLACK, w=3)
iL, iT, iR = L + TH, T + TH, R - TH
# clean the inner corners
rect(iL - 1, iT - 1, iR + 1, iT + 1, fill=WHITE)
line(iL, iT, iR, iT, 2); line(iL, iT, iL, BATH, 2); line(iR, iT, iR, BATH, 2)
# window in the end wall
wx0, wx1 = 3075, 3195
rect(wx0, T, wx1, T + TH, fill=WHITE)
line(wx0, T, wx0, T + TH, 2); line(wx1, T, wx1, T + TH, 2)
line(wx0, T + TH / 2 - 2, wx1, T + TH / 2 - 2, 1); line(wx0, T + TH / 2 + 2, wx1, T + TH / 2 + 2, 1)
# window seat
rect(3060, iT, 3210, iT + 30, outline=BLACK, w=2)
text(3135, iT + 15, "WINDOW SEAT", 10)
# hanging + shelving units along both side walls (2'-0" deep)
U = 2 * 20.25
door_top = BATH - 3.0 * 20.25
lu = iT + 82
rect(iL, lu, iL + U, BATH - 2, outline=BLACK, w=2)
dashed(iL + U / 2, lu + 6, iL + U / 2, BATH - 8)
vtext(iL + U / 2 + 9, (lu + BATH) / 2, "HANGING / SHELVES", 10)
rect(iR - U, iT, iR, door_top - 6, outline=BLACK, w=2)
dashed(iR - U / 2, iT + 6, iR - U / 2, door_top - 12)
vtext(iR - U / 2 - 9, (iT + door_top) / 2, "HANGING / SHELVES", 10)
# island
cx = (iL + iR) / 2
rect(cx - 25, 470, cx + 25, 571, outline=BLACK, w=2)
vtext(cx, 520, "ISLAND", 10)
# door from the bath (hinge at right, swings into the closet)
hx = 3285
rect(hx - 50, BATH - 1, hx, BATH + 9, fill=WHITE)
line(hx, BATH, hx, BATH - 50, 2)
d.arc([P(hx - 50, BATH - 50), P(hx + 50, BATH + 50)], 180, 270, fill=BLACK, width=2)
# exterior door on the court side (as on Ashlee's markup)
gy0, gy1 = iT + 22, iT + 72
rect(L - 1, gy0, iL + 1, gy1, fill=WHITE)
line(L, gy0, iL, gy0, 2); line(L, gy1, iL, gy1, 2)
line(iL, gy0, iL + 50, gy0, 2)
d.arc([P(iL - 50, gy0 - 50), P(iL + 50, gy0 + 50)], 0, 90, fill=BLACK, width=2)
# labels
text(cx, iT + 62, "HER CLOSET", 17)
text(cx, iT + 84, "BY INSPIRED CLOSETS", 12)
text(cx, iT + 102, "(ADDED 2023)", 11)
# 14'-0" dimension, in line with the existing dimension string
dx = 3407
line(dx, T, dx, 605, 1)
line(dx - 6, T + 6, dx + 6, T - 6, 2); line(dx - 6, 605 + 6, dx + 6, 605 - 6, 2)
line(R + 4, T, dx + 10, T, 1)
vtext(dx - 11, (T + 605) / 2, "14'-0\"", 12)
# 19'-0" across the top
dy = T - 28
line(L, dy, R, dy, 1)
line(L - 6, dy + 6, L + 6, dy - 6, 2); line(R - 6, dy + 6, R + 6, dy - 6, 2)
line(L, T - 4, L, dy - 8, 1); line(R, T - 4, R, dy - 8, 1)
text((L + R) / 2, dy - 11, "19'-0\"", 12)

# ---------------------------------------------------------------- bedroom beams
bx0, bx1 = 2954, 3318
for by in (1214, 1333):
    dashed(bx0 + 4, by - 6.75, bx1 - 4, by - 6.75, 14, 8, 2)
    dashed(bx0 + 4, by + 6.75, bx1 - 4, by + 6.75, 14, 8, 2)
text(3136, 1356, "EXPOSED WOOD BEAMS ABOVE (TYP.)", 11)

# ---------------------------------------------------------------- mechanical yard
FX = 3470
top_y, bot_y = T, 1995


def fence(x0, y0, x1, y1):
    dashed(x0, y0, x1, y1, 16, 6, 2)


fence(FX, top_y, FX, bot_y)
fence(R, top_y, FX, top_y)
fence(3292, bot_y, FX, bot_y)
for yy in range(int(top_y), int(bot_y) + 1, int(6 * 20.25)):
    rect(FX - 3, yy - 3, FX + 3, yy + 3, fill=BLACK)
vtext(FX - 22, 1180, "MECHANICAL YARD (FENCED)", 13)
vtext(FX - 22, 1610, "A/C", 11)

# ---------------------------------------------------------------- area table -> MLS figures
rect(190, 1750, 480, 1960, fill=WHITE)
x0, y0, cw, rh = 204, 1770, 250, 22
text(x0, y0, "AREA (PER MLS)", 10, True, "lm")
rows = [("LIVING", "4,848 SF"), ("NON-LIVING", "2,895 SF"), ("TOTAL", "7,743 SF")]
for i, (k, v) in enumerate(rows):
    y = y0 + 16 + i * rh
    rect(x0, y, x0 + cw, y + rh, outline=BLACK, w=1)
    line(x0 + 150, y, x0 + 150, y + rh, 1)
    text(x0 + 6, y + rh / 2, k, 8, i == 2, "lm")
    text(x0 + 156, y + rh / 2, v, 8, i == 2, "lm")

# ---------------------------------------------------------------- drop the architect's section marker
rect(1180, 1095, 1244, 1166, fill=WHITE)

# ---------------------------------------------------------------- title in the empty title column
vtext(3660, 1300, "10667 MANCHAC PASS AVE  ·  BATON ROUGE, LA", 26, True)
vtext(3720, 1300, "FLOOR PLAN  ·  DIMENSIONS APPROXIMATE  ·  PRIMARY CLOSET ADDED 2023", 13)

line(hx, BATH, hx, BATH - 50, 3)
line(iL, gy0, iL + 50, gy0, 3)
im.save(out)
