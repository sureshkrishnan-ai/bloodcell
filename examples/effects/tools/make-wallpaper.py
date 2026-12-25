#!/usr/bin/env python3
"""Generates the effects demos' wallpaper (assets/wallpaper.jpg): soft pastel colour fields with a few faint rings
low down (so a blur behind glass shows), calm enough for dark text on top. Our own art, no third-party images.
Run: python3 examples/effects/tools/make-wallpaper.py"""
import random
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw

W, H = 900, 1600
random.seed(7)
img = Image.new("RGB", (W, H), (238, 241, 247))
d = ImageDraw.Draw(img)
blobs = [((160, 240), 460, (198, 216, 246)), ((780, 520), 420, (250, 222, 206)), ((260, 1040), 480, (206, 236, 226)),
         ((800, 1320), 440, (222, 210, 246)), ((120, 1520), 320, (250, 232, 200))]
for (cx, cy), r, col in blobs:
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
img = img.filter(ImageFilter.GaussianBlur(130))
d = ImageDraw.Draw(img, "RGBA")
for i in range(9):
    x, y = random.randint(40, W - 40), random.randint(int(H * 0.45), H - 40)
    r = random.randint(24, 70)
    d.ellipse((x - r, y - r, x + r, y + r), outline=(255, 255, 255, 150), width=5)
out = Path(__file__).resolve().parent.parent / "assets" / "wallpaper.jpg"
img.save(out, quality=88)
print(out)
