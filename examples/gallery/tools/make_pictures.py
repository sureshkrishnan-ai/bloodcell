#!/usr/bin/env python3
"""Draws the gallery's two pictures (assets/picture.png: a sunset over hills; assets/night.png: a night sky with a
crescent moon) at 1280 x 960 with anti-aliased edges (drawn 4x larger, then scaled down), so they stay sharp in
big boxes and on 2x screens. Coordinates are in the 320 x 240 design.   python3 tools/make_pictures.py
"""
import pathlib
from PIL import Image, ImageDraw

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets"
W, H = 1280, 960
SS = 4                      # supersampling
K = W * SS / 320            # design units -> pixels while drawing


def hexrgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def gradient(img, top, bottom, y1):
    d = ImageDraw.Draw(img)
    a, b = hexrgb(top), hexrgb(bottom)
    end = int(y1 * K)
    for y in range(img.height):
        t = min(1.0, y / end)
        d.line([(0, y), (img.width, y)], fill=tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)))


def poly(d, pts, colour):
    d.polygon([(x * K, y * K) for x, y in pts], fill=hexrgb(colour))


def circle(d, cx, cy, r, colour):
    d.ellipse([(cx - r) * K, (cy - r) * K, (cx + r) * K, (cy + r) * K], fill=hexrgb(colour))


def save(img, name):
    img.resize((W, H), Image.LANCZOS).save(OUT / name, optimize=True)


def sunset():
    img = Image.new("RGB", (W * SS, H * SS))
    gradient(img, "#f97851", "#aa92a0", 172)
    d = ImageDraw.Draw(img)
    circle(d, 230, 80, 30.5, "#ffd678")
    poly(d, [(0, 170), (90, 120), (170, 175), (240, 140), (320, 180), (320, 240), (0, 240)], "#3c2846")
    poly(d, [(0, 205), (120, 170), (220, 210), (320, 195), (320, 240), (0, 240)], "#1e1628")
    save(img, "picture.png")


STARS = [(202, 12), (298, 14), (33, 15), (217, 15), (252, 15), (288, 15), (280, 16), (311, 18), (20, 19), (190, 24),
         (312, 29), (276, 30), (289, 31), (214, 36), (165, 38), (175, 38), (214, 42), (181, 43), (286, 46), (292, 48),
         (316, 52), (259, 54), (25, 56), (153, 63), (228, 72), (111, 73), (292, 78), (218, 80), (160, 87), (253, 87),
         (197, 88), (232, 92), (48, 93), (299, 101), (222, 107), (250, 107), (296, 116), (11, 118), (138, 121),
         (179, 127), (60, 131), (153, 134), (254, 136), (37, 137), (46, 141), (23, 142), (285, 146), (31, 147),
         (41, 147), (158, 147), (52, 148), (114, 149), (238, 149)]


def night():
    img = Image.new("RGB", (W * SS, H * SS))
    gradient(img, "#0a143c", "#1e2c72", 200)
    d = ImageDraw.Draw(img)
    for i, (x, y) in enumerate(STARS):
        circle(d, x + 0.5, y + 0.5, 0.55 if i % 3 else 0.8, "#e8ecff")
    circle(d, 60, 55, 25, "#f0ebc8")
    circle(d, 74, 50, 22, "#101c4c")
    poly(d, [(0, 190), (110, 150), (200, 200), (320, 160), (320, 240), (0, 240)], "#0f1423")
    save(img, "night.png")


sunset()
night()
print("pictures:", OUT / "picture.png", OUT / "night.png")
