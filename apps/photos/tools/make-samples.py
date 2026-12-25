#!/usr/bin/env python3
"""Photos' sample pictures: made here from code (gradients, layered hills, waves, patterns), so the app ships no
one else's photos. Run from apps/photos: python3 tools/make-samples.py (needs Pillow). Writes assets/photos/<album>/."""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

W, H = 1200, 800
OUT = Path(__file__).resolve().parent.parent / "assets" / "photos"


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def sky(top, bottom):
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=lerp(top, bottom, y / H))
    return im


def ridge(d, rnd, base, amp, colour, rough=6):
    pts = [(0, H)]
    phase = [rnd.random() * 6.28 for _ in range(rough)]
    for x in range(0, W + 8, 8):
        y = base
        for k in range(rough):
            y += amp / (k + 1) * math.sin(x / W * (k + 1) * 2.4 + phase[k])
        pts.append((x, y))
    pts.append((W, H))
    d.polygon(pts, fill=colour)


def mountains(name, seed, top, bottom, layers, sun=None, stars=False):
    rnd = random.Random(seed)
    im = sky(top, bottom)
    d = ImageDraw.Draw(im)
    if stars:
        for _ in range(260):
            x, y, r = rnd.random() * W, rnd.random() * H * 0.6, rnd.random() * 1.6
            d.ellipse([x - r, y - r, x + r, y + r], fill=(235, 235, 255))
    if sun:
        (sx, sy, sr, sc) = sun
        glow = Image.new("RGB", (W, H), (0, 0, 0))
        ImageDraw.Draw(glow).ellipse([sx - sr * 3, sy - sr * 3, sx + sr * 3, sy + sr * 3], fill=tuple(c // 3 for c in sc))
        im = Image.blend(im, Image.eval(Image.composite(glow, im, glow.convert("L")), lambda v: v), 0.0)
        im.paste(Image.new("RGB", (W, H), sc), mask=glow.convert("L").filter(ImageFilter.GaussianBlur(60)).point(lambda v: min(255, v * 2) // 2))
        d = ImageDraw.Draw(im)
        d.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=sc)
    for i, (base, amp, colour) in enumerate(layers):
        ridge(d, rnd, base, amp, colour)
    return im


def coast(seed, top, bottom, sea_top, sea_bottom, sun):
    rnd = random.Random(seed)
    im = sky(top, bottom)
    d = ImageDraw.Draw(im)
    horizon = int(H * 0.58)
    sx, sr, sc = sun
    d.ellipse([sx - sr, horizon - sr * 1.3, sx + sr, horizon + sr * 0.7], fill=sc)
    for y in range(horizon, H):
        t = (y - horizon) / (H - horizon)
        d.line([(0, y), (W, y)], fill=lerp(sea_top, sea_bottom, t))
    for i in range(70):
        y = horizon + 4 + (i / 70) ** 1.6 * (H - horizon)
        w = 30 + (i / 70) * 220
        x = sx + rnd.uniform(-1, 1) * (40 + i * 3)
        d.line([(x - w / 2, y), (x + w / 2, y)], fill=lerp(sc, sea_top, 0.35 + rnd.random() * 0.3), width=2)
    for i in range(14):
        y = horizon + (i / 14) ** 1.4 * (H - horizon)
        d.line([(0, y), (W, y)], fill=lerp(sea_top, (255, 255, 255), 0.08), width=1)
    return im.filter(ImageFilter.GaussianBlur(0.6))


def pattern(kind, seed, colours, bg):
    rnd = random.Random(seed)
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)
    if kind == "circles":
        for _ in range(90):
            r = rnd.uniform(20, 160)
            x, y = rnd.uniform(-50, W + 50), rnd.uniform(-50, H + 50)
            d.ellipse([x - r, y - r, x + r, y + r], outline=rnd.choice(colours), width=rnd.choice([2, 3, 6]))
    elif kind == "tiles":
        s = 80
        for gx in range(0, W, s):
            for gy in range(0, H, s):
                c = rnd.choice(colours)
                k = rnd.randrange(4)
                pts = [[(gx, gy), (gx + s, gy), (gx, gy + s)], [(gx + s, gy), (gx + s, gy + s), (gx, gy)],
                       [(gx, gy + s), (gx + s, gy + s), (gx + s, gy)], [(gx, gy), (gx, gy + s), (gx + s, gy + s)]][k]
                d.polygon(pts, fill=c)
    elif kind == "waves":
        for i in range(48):
            c = colours[i % len(colours)]
            amp, f, ph = rnd.uniform(10, 40), rnd.uniform(1.5, 4), rnd.random() * 6
            y0 = i * H / 44 - 30
            pts = [(x, y0 + amp * math.sin(x / W * f * 6.28 + ph)) for x in range(0, W + 10, 10)]
            d.line(pts, fill=c, width=7)
    else:  # rays
        cx, cy = W * 0.5, H * 0.55
        for i in range(72):
            a0, a1 = i / 72 * 6.283, (i + 0.5) / 72 * 6.283
            d.polygon([(cx, cy), (cx + 1500 * math.cos(a0), cy + 1500 * math.sin(a0)), (cx + 1500 * math.cos(a1), cy + 1500 * math.sin(a1))], fill=colours[i % len(colours)])
        d.ellipse([cx - 90, cy - 90, cx + 90, cy + 90], fill=bg)
    return im


def main():
    pics = {
        "Mountains": {
            "Alpenglow": mountains("a", 1, (40, 30, 80), (250, 150, 120), [(430, 90, (90, 60, 110)), (520, 70, (60, 40, 80)), (640, 50, (30, 22, 45))], sun=(860, 380, 46, (255, 210, 160))),
            "Blue ridges": mountains("b", 2, (120, 170, 220), (220, 235, 245), [(380, 60, (150, 175, 205)), (470, 70, (110, 140, 180)), (560, 70, (75, 100, 140)), (680, 40, (45, 60, 95))]),
            "Night pass": mountains("c", 3, (5, 8, 25), (30, 40, 80), [(500, 110, (20, 25, 50)), (620, 70, (10, 12, 28))], sun=(300, 180, 34, (240, 240, 225)), stars=True),
            "Green valley": mountains("d", 4, (150, 200, 235), (240, 240, 220), [(420, 60, (110, 150, 120)), (520, 60, (70, 120, 80)), (650, 45, (40, 85, 55))], sun=(980, 160, 40, (255, 245, 200))),
        },
        "Coast": {
            "Sunset bay": coast(5, (60, 40, 110), (250, 130, 90), (90, 60, 100), (20, 20, 45), (600, 70, (255, 200, 120))),
            "Grey morning": coast(6, (150, 160, 175), (210, 210, 210), (120, 135, 150), (60, 70, 85), (420, 50, (235, 235, 230))),
            "High noon": coast(7, (30, 110, 200), (150, 200, 240), (20, 110, 170), (5, 40, 90), (800, 40, (255, 255, 235))),
            "Moonlit sea": coast(8, (4, 6, 20), (20, 30, 60), (15, 25, 55), (2, 4, 15), (700, 36, (230, 230, 210))),
        },
        "Patterns": {
            "Rings": pattern("circles", 9, [(255, 69, 58), (255, 159, 10), (48, 209, 88), (10, 132, 255)], (18, 18, 22)),
            "Triangles": pattern("tiles", 10, [(220, 31, 58), (40, 40, 48), (240, 240, 245), (255, 159, 10)], (18, 18, 22)),
            "Ribbons": pattern("waves", 11, [(100, 210, 255), (191, 90, 242), (255, 55, 95)], (12, 12, 20)),
            "Sunburst": pattern("rays", 12, [(255, 214, 10), (255, 159, 10)], (30, 20, 10)),
        },
    }
    for album, items in pics.items():
        d = OUT / album
        d.mkdir(parents=True, exist_ok=True)
        for name, im in items.items():
            im.save(d / f"{name}.jpg", quality=84, optimize=True)
            print(d / f"{name}.jpg")


if __name__ == "__main__":
    main()
