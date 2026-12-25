#!/usr/bin/env python3
"""Retro raycaster intro teasers for Bloodcell and Bloodwork.

Everything here is procedural: the corridor, textures, emblems, wordmark glyphs,
vortex, flash, melt and the soundtrack are computed from code (numpy + Pillow).
Only the tagline text uses an installed system font (DejaVu Serif/Sans, whose
licence allows embedding).  MIT licence, see README.md.

  python gen_intro.py bloodcell bloodwork             # render both videos
  python gen_intro.py bloodcell --stills 2,8,12,15    # PNG stills for review
"""
import argparse
import math
import os
import tempfile
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 320, 180          # world render resolution (upscaled x4)
LW, LH = 640, 360        # logo / card resolution (upscaled x2)
OW, OH = 1280, 720
FPS = 30
SR = 48000
FOV = math.radians(68)
WALLH = 1.3
CAMZ = 0.5
CY = 5.5                 # corridor centre line (map y)

FONT_DIR = '/usr/share/fonts/truetype/dejavu/'
F_SERIF = FONT_DIR + 'DejaVuSerif-Bold.ttf'
F_SANS = FONT_DIR + 'DejaVuSans-Bold.ttf'
F_MONO = FONT_DIR + 'DejaVuSansMono.ttf'


def font(path, size):
    return ImageFont.truetype(path, size)


# ----------------------------------------------------------------------------- utils

def sstep(a, b, x):
    x = np.clip((x - a) / (b - a), 0.0, 1.0)
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def pnoise(h, w, beta, rng):
    """Periodic 1/f^beta noise in [0,1]."""
    n = rng.standard_normal((h, w))
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.fftfreq(w)[None, :]
    f = np.sqrt(fx * fx + fy * fy)
    f[0, 0] = 1
    s = np.fft.fft2(n) / f ** beta
    s[0, 0] = 0
    r = np.real(np.fft.ifft2(s))
    return ((r - r.min()) / (r.max() - r.min())).astype(np.float32)


def ramp(stops, n):
    stops = np.array(stops, np.float32) / 255
    xs = np.linspace(0, 1, len(stops))
    t = np.linspace(0, 1, n)
    return np.stack([np.interp(t, xs, stops[:, c]) for c in range(3)], -1)


def colormap(v, stops):
    """Map v in [0,1] through colour stops (list of (pos, rgb255))."""
    pos = np.array([s[0] for s in stops], np.float32)
    cols = np.array([s[1] for s in stops], np.float32) / 255
    out = np.stack([np.interp(v, pos, cols[:, c]) for c in range(3)], -1)
    return out.astype(np.float32)


# ----------------------------------------------------------------------------- palette

def build_palette():
    parts = [
        ramp([(0, 0, 0), (34, 3, 3), (80, 6, 5), (130, 10, 8), (180, 22, 14), (225, 48, 28)], 22),
        ramp([(8, 6, 4), (28, 20, 12), (52, 40, 22), (84, 64, 32), (120, 92, 40), (165, 125, 48),
              (210, 165, 60), (245, 210, 95), (255, 240, 170)], 34),
        ramp([(16, 14, 13), (40, 35, 31), (70, 62, 54), (105, 96, 84)], 10),
        ramp([(70, 16, 0), (150, 52, 6), (225, 110, 18), (255, 180, 50), (255, 225, 120)], 12),
        ramp([(40, 12, 8), (70, 26, 16), (95, 40, 24)], 5),
        ramp([(24, 21, 12), (46, 40, 22), (72, 62, 34), (100, 86, 46), (130, 112, 60)], 10),
        np.array([[1, 1, 1], [0.98, 0.95, 0.82], [0.95, 0.88, 0.66], [0.9, 0.78, 0.48]], np.float32),
    ]
    return np.concatenate(parts, 0).astype(np.float32)


PAL = build_palette()


def build_lut(pal, bits=6):
    n = 1 << bits
    v = (np.arange(n, dtype=np.float32) + 0.5) / n
    r, g, b = np.meshgrid(v, v, v, indexing='ij')
    c = np.stack([r, g, b], -1).reshape(-1, 3)
    w = np.array([0.30, 0.50, 0.20], np.float32)
    idx = np.empty(len(c), np.int32)
    for i in range(0, len(c), 16384):
        d = (((c[i:i + 16384, None, :] - pal[None]) ** 2) * w).sum(-1)
        idx[i:i + 16384] = d.argmin(1)
    return idx


LUT = build_lut(PAL)
BAYER4 = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) + 0.5) / 16 - 0.5


def quantize(img, amp=0.045):
    h, w, _ = img.shape
    th = np.tile(BAYER4, (h // 4 + 1, w // 4 + 1))[:h, :w, None]
    x = np.clip(img + th * amp, 0, 0.9999)
    q = (x * 64).astype(np.int32)
    return PAL[LUT[(q[..., 0] << 12) | (q[..., 1] << 6) | q[..., 2]]]


def upscale(img, k):
    return np.repeat(np.repeat(img, k, 0), k, 1)


# ----------------------------------------------------------------------------- textures

GOLD = np.array([0.86, 0.62, 0.18], np.float32)
GOLD_HI = np.array([1.0, 0.86, 0.42], np.float32)
GOLD_LO = np.array([0.42, 0.28, 0.07], np.float32)
RED = np.array([0.72, 0.05, 0.035], np.float32)
DARK = np.array([0.07, 0.03, 0.025], np.float32)
YY, XX = np.mgrid[0:64, 0:64]


def tex_brick(rng, tone=(0.44, 0.33, 0.17)):
    y, x = YY, XX
    row = y // 8
    off = (row % 2) * 8
    bx = ((x + off) // 16) % 4
    bid = row * 4 + bx
    tones = 0.65 + 0.55 * rng.random(64)
    hue = rng.normal(0, 0.02, (64, 3))
    n = pnoise(64, 64, 1.3, rng)
    n2 = pnoise(64, 64, 0.7, rng)
    col = (np.array(tone)[None, None] + hue[bid]) * tones[bid][..., None] * (0.6 + 0.7 * n[..., None])
    col *= (0.7 + 0.45 * n2[..., None])
    yy = y % 8
    xx = (x + off) % 16
    col = np.where((yy == 0)[..., None], col * 1.35, col)
    col = np.where((xx == 0)[..., None], col * 1.18, col)
    col = np.where((yy == 6)[..., None], col * 0.68, col)
    col = np.where((xx == 14)[..., None], col * 0.78, col)
    mort = (yy == 7) | (xx == 15)
    col = np.where(mort[..., None], np.array([0.06, 0.045, 0.03]) * (0.6 + 0.8 * n[..., None]), col)
    return np.clip(col, 0, 1).astype(np.float32)


def gold_frame(col, t=3):
    d = np.minimum(np.minimum(XX, 63 - XX), np.minimum(YY, 63 - YY))
    tl = (XX < YY) & (XX < 63 - YY) | (YY < XX) & (YY < 63 - XX)  # left / top edges
    g = np.where(tl[..., None], GOLD_HI, GOLD * 0.8)
    g = np.where((d == 0)[..., None], GOLD_LO * 0.6, g)
    g = np.where((d == t - 1)[..., None], GOLD_LO, g)
    m = d < t
    col[m] = g[m]
    return col


def tex_panel(rng):
    n = pnoise(64, 64, 1.0, rng)
    col = (DARK * (0.6 + 0.9 * n[..., None])).astype(np.float32)
    emi = np.zeros((64, 64), np.float32)
    dd = np.abs(XX - 31.5) / 16 + np.abs(YY - 31.5) / 27
    inner = dd < 0.8
    ring = (dd >= 0.8) & (dd < 1.0)
    col[ring] = GOLD * (0.7 + 0.5 * n[ring][:, None])
    col[inner] = RED * (0.55 + 0.8 * n[inner][:, None])
    # inner drop silhouette
    drop = (np.hypot(XX - 31.5, YY - 36) < 7) | ((YY > 22) & (YY < 36) & (np.abs(XX - 31.5) < (YY - 22) * 0.5))
    col[drop & inner] = np.array([0.28, 0.01, 0.01])
    rim = ((dd >= 0.55) & (dd < 0.6))
    col[rim] = GOLD * 0.75
    emi[inner] = 0.45
    emi[ring | rim] = 0.15
    gold_frame(col, 3)
    # rivets
    for (px, py) in [(7, 7), (56, 7), (7, 56), (56, 56)]:
        m = np.hypot(XX - px, YY - py) < 2.2
        col[m] = GOLD_HI
    return col, emi


def tex_floor(rng):
    n = pnoise(64, 64, 1.2, rng)
    col = np.array([0.20, 0.17, 0.13], np.float32) * (0.55 + 0.8 * n[..., None])
    tid = (YY // 32) * 2 + XX // 32
    tone = 0.75 + 0.45 * rng.random(4)
    col = col * tone[tid][..., None]
    g = (YY % 32 == 0) | (XX % 32 == 0)
    col[g] = [0.04, 0.035, 0.03]
    col[(YY % 32 == 1)] *= 1.25
    return np.clip(col, 0, 1).astype(np.float32)


def tex_carpet(rng):
    sp = rng.random((64, 64))
    n = pnoise(64, 64, 1.0, rng)
    col = RED * (0.22 + 0.55 * n[..., None]) * np.where(sp[..., None] < 0.3, 0.2, 1.0)
    col = np.where((sp > 0.93)[..., None], np.array([0.85, 0.15, 0.08]), col)
    return col.astype(np.float32)


def tex_ceiling(rng):
    n = pnoise(64, 64, 1.2, rng)
    col = np.array([0.05, 0.042, 0.035], np.float32) * (0.5 + 0.9 * n[..., None])
    col[(YY % 32 == 0) | (XX % 64 == 0)] = [0.02, 0.02, 0.02]
    return col.astype(np.float32)


def flame(col, emi, t, phase, cx, base, height, width):
    y = YY.astype(np.float32)
    top = base - height * (0.85 + 0.15 * math.sin(t * 17 + phase) + 0.08 * math.sin(t * 29 + phase * 2))
    u = np.clip((base - y) / (base - top), 0, 1)
    wob = np.sin(y * 0.5 + t * 14 + phase) * 1.3 * u
    hw = width * np.sqrt(np.clip(1 - u, 0, 1)) * np.clip(u * 4, 0, 1) + 0.01
    inten = 1 - np.abs(XX - cx - wob) / hw
    inten = inten * (1 - 0.6 * u) + 0.35 * (1 - u)
    m = (inten > 0.05) & (y <= base) & (y >= top)
    c = colormap(np.clip(inten, 0, 1), [(0, (120, 10, 0)), (0.35, (230, 80, 10)), (0.65, (255, 180, 40)),
                                        (1, (255, 245, 190))])
    col[m] = c[m]
    emi[m] = 1.0


def tex_torch(brick, t, phase):
    col = brick.copy()
    emi = np.zeros((64, 64), np.float32)
    br = (np.abs(XX - 31.5) < 2.5) & (YY >= 28) & (YY < 44)
    cup = (np.abs(XX - 31.5) < 6) & (YY >= 25) & (YY < 29)
    plate = (np.abs(XX - 31.5) < 4) & (YY >= 40) & (YY < 46)
    col[br | cup | plate] = [0.13, 0.11, 0.09]
    col[cup & (YY == 25)] = GOLD
    col[plate & (YY == 40)] = GOLD * 0.8
    flame(col, emi, t, phase, 31.5, 25, 17, 6)
    return col, emi


def hex_dist(h, w, s, ox=0.0, oy=0.0):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x = x + ox
    y = y + oy
    q = (np.sqrt(3) / 3 * x - y / 3) / s
    r = (2 / 3 * y) / s
    cx, cz = q, r
    cy = -cx - cz
    rx, ry, rz = np.round(cx), np.round(cy), np.round(cz)
    dx, dy, dz = np.abs(rx - cx), np.abs(ry - cy), np.abs(rz - cz)
    m1 = (dx > dy) & (dx > dz)
    m2 = ~m1 & (dy > dz)
    rx = np.where(m1, -ry - rz, rx)
    ry = np.where(m2, -rx - rz, ry)
    rz = np.where(~m1 & ~m2, -rx - ry, rz)
    ex, ey, ez = cx - rx, cy - ry, cz - rz
    d = np.maximum(np.maximum(np.abs(ex - ey), np.abs(ey - ez)), np.abs(ez - ex))  # 0 centre .. 1 edge
    cid = (rx * 7 + rz * 13).astype(np.int64)
    return d, cid


def to_float(im):
    return np.asarray(im, np.float32) / 255


UI_KINDS = ['button', 'switch', 'slider', 'chart', 'checks', 'gauge']


def ui_tex(kind, t, hexbg):
    im = Image.fromarray((hexbg * 255).astype(np.uint8))
    em = Image.new('L', (64, 64), 0)
    d = ImageDraw.Draw(im)
    e = ImageDraw.Draw(em)
    d.fontmode = '1'
    f8 = font(F_SANS, 9)
    g, gh, rd, rdh, dk = (220, 165, 55), (255, 220, 120), (175, 18, 12), (235, 50, 25), (45, 12, 10)

    def both(fn, box, fill=None, outline=None, width=1, emv=210, **kw):
        if fn in ('line', 'arc'):
            getattr(d, fn)(box, fill=fill, width=width, **kw)
            getattr(e, fn)(box, fill=emv, width=width, **kw)
            return
        getattr(d, fn)(box, fill=fill, outline=outline, width=width, **kw)
        getattr(e, fn)(box, fill=emv if fill else None, outline=emv if outline else None, width=width, **kw)

    if kind == 'button':
        press = (t % 1.6) < 0.18
        both('rounded_rectangle', (9, 21, 54, 43), fill=rdh if press else rd, outline=gh, width=2, radius=5)
        d.text((32, 32), 'RUN', font=f8, fill=(255, 235, 180), anchor='mm')
    elif kind == 'switch':
        on = (t % 2.0) > 1.0
        k = sstep(0, 0.25, (t % 1.0)) if True else 0
        pos = lerp(21, 43, k) if on else lerp(43, 21, k)
        both('rounded_rectangle', (12, 25, 52, 40), fill=rd if pos > 32 else dk, outline=g, width=2, radius=7)
        both('ellipse', (pos - 7, 25, pos + 7, 40), fill=gh, outline=(120, 80, 20), emv=240)
        d.text((32, 14), 'ON' if pos > 32 else 'OFF', font=f8, fill=gh, anchor='mm')
    elif kind == 'slider':
        p = 0.5 + 0.42 * math.sin(t * 1.9)
        kx = 10 + 44 * p
        d.line((10, 34, 54, 34), fill=dk, width=4)
        both('line', (10, 34, kx, 34), fill=rdh, width=4)
        for i in range(5):
            d.line((10 + i * 11, 41, 10 + i * 11, 44), fill=g)
        both('rectangle', (kx - 3, 27, kx + 3, 41), fill=gh, outline=(110, 70, 15), emv=240)
        d.text((32, 16), '%d%%' % int(p * 100), font=f8, fill=gh, anchor='mm')
    elif kind == 'chart':
        d.line((9, 50, 55, 50), fill=g, width=1)
        d.line((9, 14, 9, 50), fill=g, width=1)
        for i in range(5):
            hgt = 8 + 26 * (0.5 + 0.5 * math.sin(t * 2.3 + i * 1.3))
            both('rectangle', (13 + i * 8, 50 - hgt, 18 + i * 8, 49), fill=rdh if i % 2 else gh)
    elif kind == 'checks':
        for i in range(3):
            y0 = 14 + i * 13
            on = ((t * 1.2) % 4) > i + 0.5
            both('rectangle', (11, y0, 20, y0 + 9), fill=rd if on else dk, outline=gh)
            if on:
                d.line((13, y0 + 5, 15, y0 + 7, 19, y0 + 2), fill=(255, 240, 200), width=2)
            d.line((25, y0 + 5, 25 + 22 + 6 * (i % 2), y0 + 5), fill=g, width=2)
    elif kind == 'gauge':
        p = 0.5 + 0.45 * math.sin(t * 1.3)
        d.arc((14, 14, 50, 50), 0, 360, fill=dk, width=6)
        both('arc', (14, 14, 50, 50), fill=rdh, width=6, start=-90, end=-90 + 360 * p)
        d.text((32, 32), '%d' % int(p * 100), font=f8, fill=gh, anchor='mm')
    col = to_float(im)
    emi = to_float(em) * 0.95
    gold_frame(col, 3)
    return col, emi


def hex_bg(rng):
    n = pnoise(64, 64, 1.0, rng)
    hd, _ = hex_dist(64, 64, 6.0, 3, 2)
    col = (DARK * 0.8 * (0.6 + 0.8 * n[..., None])).astype(np.float32)
    col[hd > 0.82] = [0.30, 0.06, 0.04]
    return col


def wide_hex_wall(rng, w):
    n = pnoise(64, w, 1.0, rng)
    hd, cid = hex_dist(64, w, 11.0, 0, 0)
    col = (np.array([0.06, 0.03, 0.025], np.float32) * (0.5 + 0.9 * n[..., None]))
    edge = hd > 0.88
    col[edge] = GOLD * 0.4 * (0.6 + 0.6 * n[edge][:, None])
    emi = np.zeros((64, w), np.float32)
    lit = ((cid * 2654435761) % 13 == 0) & ~edge & (hd < 0.6)
    col[lit] = RED * 0.7
    emi[lit] = 0.5
    emi[edge] = 0.05
    return col, emi


def wide_forge(rng, w, brick, t):
    """192x64 forge mouth: stone arch with a fire inside."""
    col = np.concatenate([brick] * (w // 64), 1).copy()
    emi = np.zeros((64, w), np.float32)
    y, x = np.mgrid[0:64, 0:w].astype(np.float32)
    cx = w / 2
    arch = (np.abs(x - cx) < 46) & ((y > 26) | (np.hypot(x - cx, (y - 26) * 1.4) < 46))
    rim = (np.abs(x - cx) < 54) & ((y > 26) | (np.hypot(x - cx, (y - 26) * 1.4) < 54)) & ~arch
    col[rim] = GOLD * 0.5 * (0.7 + 0.4 * rng.random(rim.sum()))[:, None]
    col[arch] = [0.03, 0.01, 0.0]
    # fire: noise columns scrolling upward
    fn = FORGE_NOISE
    sy = ((y + t * 40) % 64).astype(int)
    sx = (x % 64).astype(int)
    v = fn[sy, sx] * np.clip((y - 18) / 40, 0, 1) * 1.6 - 0.25 + 0.2 * np.sin(x * 0.3 + t * 9)
    v = np.clip(v, 0, 1)
    fire = arch & (v > 0.08)
    c = colormap(v, [(0, (60, 5, 0)), (0.3, (190, 50, 5)), (0.6, (250, 140, 25)), (1, (255, 240, 170))])
    col[fire] = c[fire]
    emi[arch] = 1.0
    return col, emi


# ----------------------------------------------------------------------------- sprites

def rgba_from(im):
    a = np.asarray(im.convert('RGBA'), np.float32) / 255
    return a


def drop_mask(S, cx, cy, r, tip):
    y, x = np.mgrid[0:S, 0:S].astype(np.float32) + 0.5
    circ = np.hypot(x - cx, y - cy) < r
    u = np.clip((y - tip) / (cy - tip), 0, 1)
    cone = (y >= tip) & (y <= cy) & (np.abs(x - cx) < r * u ** 1.25)
    return circ | cone


def dilate(m, k=1):
    o = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o


def shade_drop(rgba, m, cx, cy, r):
    S = m.shape[0]
    y, x = np.mgrid[0:S, 0:S].astype(np.float32) + 0.5
    hl = np.hypot(x - (cx - r * 0.4), y - (cy - r * 0.5)) / (r * 2)
    base = colormap(np.clip(1 - hl, 0, 1), [(0, (60, 0, 0)), (0.4, (140, 8, 6)), (0.75, (205, 25, 15)),
                                            (1, (245, 70, 40))])
    hd, _ = hex_dist(S, S, r / 3.2, 0, 0)
    base[hd > 0.85] *= 0.55
    spec = (np.hypot((x - (cx - r * 0.45)) * 1.6, y - (cy - r * 0.35)) < r * 0.22)
    base[spec] = [1.0, 0.88, 0.75]
    out = dilate(m, 1) & ~m
    rgba[out] = [0.1, 0.0, 0.0, 1.0]
    rgba[m, :3] = base[m]
    rgba[m, 3] = 1


def emblem_cell():
    S = 128
    rgba = np.zeros((S, S, 4), np.float32)
    y, x = np.mgrid[0:S, 0:S].astype(np.float32) + 0.5
    r = np.hypot(x - 64, y - 64)
    th = np.arctan2(y - 64, x - 64)
    p = (th * 8 / (2 * np.pi) + 0.5) % 1
    tri = 1 - 2 * np.abs(p - 0.5)
    ring_o = 54 + 9 * np.clip((tri - 0.55) / 0.45, 0, 1)
    ring = (r < ring_o) & (r >= 44)
    sh = 0.7 + 0.4 * np.cos(th + 2.3) - 0.25 * np.abs(r - 49) / 6
    gold = colormap(np.clip(sh, 0, 1), [(0, (90, 55, 10)), (0.5, (200, 145, 40)), (0.8, (250, 205, 90)),
                                         (1, (255, 245, 190))])
    edge = dilate(ring, 1) & ~ring
    rgba[edge] = [0.12, 0.05, 0.0, 1]
    rgba[ring, :3] = gold[ring]
    rgba[ring, 3] = 1
    # six hex cells on the ring
    for k in range(6):
        a = k * np.pi / 3 + np.pi / 6
        hx, hy = 64 + 49 * math.cos(a), 64 + 49 * math.sin(a)
        hd, _ = hex_dist(S, S, 6.0, -hx, -hy)  # centred hex at (hx,hy)
        m = (hd < 0.9) & (np.hypot(x - hx, y - hy) < 9)
        rgba[m] = [0.55, 0.03, 0.02, 1]
        rgba[m & (hd < 0.45)] = [0.95, 0.3, 0.15, 1]
        rgba[m & (hd > 0.75)] = [1.0, 0.85, 0.4, 1]
    dm = drop_mask(S, 64, 74, 25, 24)
    shade_drop(rgba, dm, 64, 74, 25)
    return rgba


def emblem_work():
    S = 128
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # window frame (the IDE)
    d.rectangle((18, 24, 110, 108), fill=(16, 4, 3), outline=(20, 8, 0), width=1)
    d.rectangle((19, 25, 109, 107), outline=(225, 170, 60), width=5)
    d.rectangle((23, 29, 105, 39), fill=(150, 18, 12))
    for i, c in enumerate([(255, 220, 120), (220, 160, 60), (160, 100, 30)]):
        d.ellipse((27 + i * 9, 31, 33 + i * 9, 37), fill=c)
    d.line((19, 25, 109, 25), fill=(255, 235, 160), width=1)
    # forge hammer crossing the window: handle bottom-left -> head top-right
    hx0, hy0, hx1, hy1 = 12, 122, 100, 34
    d.line((hx0, hy0, hx1, hy1), fill=(20, 8, 2), width=12)
    d.line((hx0, hy0, hx1, hy1), fill=(150, 95, 35), width=8)
    d.line((hx0 + 2, hy0 - 3, hx1 + 1, hy1 - 3), fill=(225, 170, 80), width=2)
    ang = math.atan2(hy1 - hy0, hx1 - hx0) + math.pi / 2
    ux, uy = math.cos(ang), math.sin(ang)
    vx, vy = -uy, ux
    pts = []
    for (a, b) in [(-26, -11), (26, -11), (26, 11), (-26, 11)]:
        pts.append((hx1 + ux * a + vx * b, hy1 + uy * a + vy * b))
    d.polygon(pts, fill=(84, 76, 66), outline=(12, 6, 3))
    d.line(pts[0:2], fill=(235, 195, 115), width=3)
    d.line((pts[1], pts[2]), fill=(130, 118, 100), width=2)
    d.line((pts[2], pts[3]), fill=(40, 34, 30), width=2)
    rgba = rgba_from(im)
    dm = drop_mask(S, 64, 80, 20, 44)
    shade_drop(rgba, dm, 64, 80, 20)
    return rgba


def anvil_sprite():
    im = Image.new('RGBA', (96, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    body = [(4, 14), (22, 10), (88, 10), (88, 20), (66, 24), (60, 34), (62, 46), (78, 52), (78, 62),
            (18, 62), (18, 52), (34, 46), (36, 34), (30, 24), (18, 21)]
    d.polygon(body, fill=(30, 26, 24), outline=(8, 5, 4))
    d.line([(22, 10), (88, 10)], fill=(255, 170, 60), width=2)
    d.line([(4, 14), (22, 10)], fill=(230, 130, 40), width=1)
    d.line([(88, 11), (88, 20)], fill=(140, 70, 20), width=1)
    d.rectangle((18, 58, 78, 62), fill=(25, 20, 18))
    return rgba_from(im)


def ide_panel(kind, t):
    im = Image.new('RGBA', (100, 76), (34, 7, 6, 230))
    d = ImageDraw.Draw(im)
    d.fontmode = '1'
    f7 = font(F_SANS, 8)
    m7 = font(F_MONO, 8)
    gold, gh, red, cream, dk = (220, 165, 55, 255), (255, 220, 120, 255), (170, 22, 14, 255), \
        (245, 225, 180, 255), (60, 16, 12, 255)
    titles = {'palette': 'Tool Palette', 'inspector': 'Object Inspector', 'form': 'Form1 - Design',
              'code': 'main.blood'}
    d.rectangle((2, 2, 97, 12), fill=red)
    d.text((5, 3), titles[kind], font=f7, fill=gh)
    if kind == 'palette':
        sel = int(t * 2.5) % 12
        for i in range(12):
            cx, cy = 6 + (i % 4) * 22, 16 + (i // 4) * 19
            d.rectangle((cx, cy, cx + 19, cy + 16), fill=(110, 24, 16, 255) if i == sel else dk,
                        outline=gh if i == sel else (130, 90, 30, 255))
            ix, iy = cx + 3, cy + 3
            if i == 0:
                d.rounded_rectangle((ix, iy + 2, ix + 13, iy + 9), radius=2, fill=red, outline=gh)
            elif i == 1:
                d.text((ix + 3, iy - 1), 'A', font=f7, fill=cream)
            elif i == 2:
                d.rectangle((ix + 1, iy + 1, ix + 9, iy + 9), outline=cream)
                d.line((ix + 2, iy + 5, ix + 4, iy + 8, ix + 9, iy + 2), fill=gh)
            elif i == 3:
                d.ellipse((ix + 1, iy + 1, ix + 10, iy + 10), outline=cream)
                d.ellipse((ix + 4, iy + 4, ix + 7, iy + 7), fill=gh)
            elif i == 4:
                d.line((ix, iy + 6, ix + 13, iy + 6), fill=cream)
                d.rectangle((ix + 7, iy + 2, ix + 9, iy + 10), fill=gh)
            elif i == 5:
                for k in range(3):
                    d.line((ix, iy + 1 + k * 4, ix + 13, iy + 1 + k * 4), fill=cream)
            elif i == 6:
                d.polygon([(ix, iy + 10), (ix + 5, iy + 3), (ix + 9, iy + 8), (ix + 13, iy + 10)], fill=gold)
            elif i == 7:
                d.rectangle((ix, iy, ix + 13, iy + 10), outline=cream)
                d.line((ix, iy + 5, ix + 13, iy + 5), fill=cream)
                d.line((ix + 6, iy, ix + 6, iy + 10), fill=cream)
            elif i == 8:
                d.rectangle((ix, iy + 2, ix + 13, iy + 9), outline=cream)
                d.line((ix + 3, iy + 4, ix + 3, iy + 7), fill=gh)
            elif i == 9:
                d.rectangle((ix, iy + 3, ix + 13, iy + 8), outline=cream)
                d.rectangle((ix + 1, iy + 4, ix + 8, iy + 7), fill=red)
            elif i == 10:
                d.rectangle((ix, iy + 1, ix + 5, iy + 4), fill=gold)
                d.rectangle((ix, iy + 4, ix + 13, iy + 10), outline=cream)
            else:
                d.line((ix, iy + 1, ix + 4, iy + 1), fill=cream)
                d.line((ix + 3, iy + 5, ix + 9, iy + 5), fill=cream)
                d.line((ix + 3, iy + 9, ix + 11, iy + 9), fill=cream)
    elif kind == 'inspector':
        rows = [('Name', 'Button1'), ('Caption', 'Run'), ('Left', '120'), ('Top', '48'), ('Width', '96'),
                ('Color', 'clBlood'), ('OnClick', 'RunClick')]
        sel = int(t * 1.5) % len(rows)
        for i, (k, v) in enumerate(rows):
            y0 = 15 + i * 8.5
            bg = (120, 22, 14, 255) if i == sel else ((52, 12, 10, 255) if i % 2 else (40, 9, 8, 255))
            d.rectangle((3, y0, 96, y0 + 8), fill=bg)
            d.text((5, y0 - 1), k, font=f7, fill=cream)
            d.text((47, y0 - 1), v, font=f7, fill=gh)
        d.line((44, 15, 44, 74), fill=(130, 90, 30, 255))
    elif kind == 'form':
        d.rectangle((5, 15, 94, 72), fill=(58, 20, 16, 255))
        for gy in range(17, 72, 4):
            for gx in range(7, 94, 4):
                d.point((gx, gy), fill=(110, 60, 40, 255))
        d.text((9, 20), 'Name:', font=f7, fill=cream)
        d.rectangle((38, 19, 88, 29), fill=(20, 6, 5, 255), outline=gold)
        bx = 38 + 10 * sstep(0, 1, (t * 0.6) % 2 if (t * 0.6) % 2 < 1 else 2 - (t * 0.6) % 2)
        by = 42
        d.rounded_rectangle((bx, by, bx + 34, by + 13), radius=2, fill=red, outline=gh)
        d.text((bx + 17, by + 6), 'Run', font=f7, fill=cream, anchor='mm')
        if int(t * 4) % 2 == 0:
            for (hx, hy) in [(bx - 2, by - 2), (bx + 17, by - 2), (bx + 36, by - 2), (bx - 2, by + 6),
                             (bx + 36, by + 6), (bx - 2, by + 15), (bx + 17, by + 15), (bx + 36, by + 15)]:
                d.rectangle((hx - 1, hy - 1, hx + 1, hy + 1), fill=gh)
        mx, my = bx + 22, by + 9
        d.polygon([(mx, my), (mx, my + 10), (mx + 3, my + 7), (mx + 7, my + 7)], fill=(255, 255, 255, 255),
                  outline=(0, 0, 0, 255))
    elif kind == 'code':
        lines = [('namespace demo', 0), ('', 0), ('pub fn add(a: i64,', 1), ('   b: i64) -> i64 {', 2),
                 ('  let s = a + b', 3), ('  if s > 10 {', 3), ('    return 10 }', 3), ('  s', 3), ('}', 0)]
        for i, (ln, k) in enumerate(lines):
            y0 = 14 + i * 6.6
            words = ln.split(' ')
            x0 = 4
            for wd in words:
                c = cream
                if wd in ('namespace', 'pub', 'fn', 'let', 'if', 'return'):
                    c = (240, 70, 40, 255)
                elif wd.startswith(('i64', '10')):
                    c = gh
                d.text((x0, y0 - 1), wd, font=m7, fill=c)
                x0 += d.textlength(wd + ' ', font=m7)
        if int(t * 3) % 2:
            d.rectangle((34, 14 + 7 * 6.6, 35, 14 + 7 * 6.6 + 6), fill=gh)
    d.rectangle((0, 0, 99, 75), outline=(15, 4, 2, 255), width=1)
    d.rectangle((1, 1, 98, 74), outline=gold, width=1)
    return rgba_from(im)


# ----------------------------------------------------------------------------- world

class Sprite:
    def __init__(self, x, y, z, w, h, tex, emi=0.8, alpha=1.0):
        self.x, self.y, self.z, self.w, self.h, self.tex, self.emi, self.alpha = x, y, z, w, h, tex, emi, alpha


class World:
    """Grid map: gx/gy hold texture ids for faces hit on x / y sides (0 = empty)."""

    def __init__(self, kind, seed):
        self.kind = kind
        rng = np.random.default_rng(seed)
        self.rng = rng
        NX, NY = 36, 11
        self.NX, self.NY = NX, NY
        brick = tex_brick(rng)
        brick2 = tex_brick(rng, (0.40, 0.31, 0.17))
        self.brick = brick
        texs = [np.zeros((64, 64, 3), np.float32), brick, brick2]   # 0 unused, 1,2 bricks
        emis = [np.zeros((64, 64), np.float32)] * 3
        pc, pe = tex_panel(rng)
        self.T_PANEL = len(texs)
        texs.append(pc)
        emis.append(pe)
        self.T_TORCH = len(texs)
        texs += [brick.copy(), brick.copy()]
        emis += [np.zeros((64, 64), np.float32)] * 2
        self.hexbg = hex_bg(rng)
        self.T_UI = len(texs)
        for _ in UI_KINDS:
            texs.append(np.zeros((64, 64, 3), np.float32))
            emis.append(np.zeros((64, 64), np.float32))
        self.T_END = len(texs)
        nend = 5 if kind == 'bloodcell' else 3
        for _ in range(nend):
            texs.append(np.zeros((64, 64, 3), np.float32))
            emis.append(np.zeros((64, 64), np.float32))
        self.tex = np.stack(texs)
        self.emi = np.stack(emis)
        self.floor = tex_floor(rng)
        self.carpet = tex_carpet(rng)
        self.ceil = tex_ceiling(rng)
        if kind == 'bloodcell':
            ec, ee = wide_hex_wall(rng, 320)
            for i in range(5):
                self.tex[self.T_END + i] = ec[:, i * 64:(i + 1) * 64]
                self.emi[self.T_END + i] = ee[:, i * 64:(i + 1) * 64]

        gx = np.zeros((NX, NY), np.int32)
        gy = np.zeros((NX, NY), np.int32)

        def wall(x, y, tx, ty=None):
            gx[x, y] = tx
            gy[x, y] = tx if ty is None else ty

        for x in range(NX):
            for y in range(NY):
                wall(x, y, 1 + (x * 7 + y * 3) % 2)
        chamber = 25 if kind == 'bloodwork' else 99
        self.torches = []
        for x in range(1, 34):
            if x >= chamber:
                for y in range(1, 10):
                    gx[x, y] = gy[x, y] = 0
                continue
            for y in range(3, 8):
                gx[x, y] = gy[x, y] = 0
            if x % 4 == 0 and 4 <= x <= 28 and x < chamber:
                ui = self.T_UI + (x // 4) % len(UI_KINDS)
                front = ui if kind == 'bloodcell' else 1
                wall(x, 3, front, self.T_PANEL)
                wall(x, 7, front if kind == 'bloodcell' else 2, self.T_PANEL)
            if x % 4 == 2 and x < min(chamber, 33):
                t1 = self.T_TORCH + (x // 4) % 2
                gy[x, 2] = t1
                gy[x, 8] = self.T_TORCH + 1 - (x // 4) % 2
                self.torches.append((x + 0.5, 3.12, 0.62, (x // 4) * 1.7))
                self.torches.append((x + 0.5, 7.88, 0.62, (x // 4) * 1.7 + 0.9))
        if kind == 'bloodcell':
            for i, y in enumerate(range(3, 8)):
                wall(34, y, self.T_END + i)
            self.end_light = (33.4, CY, 0.6, (0.9, 0.2, 0.1), 0.55)
        else:
            for x in (27, 31):
                gy[x, 0] = self.T_TORCH
                gy[x, 10] = self.T_TORCH + 1
                self.torches.append((x + 0.5, 1.12, 0.62, x * 0.3))
                self.torches.append((x + 0.5, 9.88, 0.62, x * 0.3 + 1))
            for i, y in enumerate(range(4, 7)):
                wall(34, y, self.T_END + i)
            self.end_light = (33.6, CY, 0.3, (1.2, 0.5, 0.16), 1.0)
        self.gx, self.gy = gx, gy
        self.forge_noise = pnoise(64, 64, 0.9, rng)
        global FORGE_NOISE
        FORGE_NOISE = self.forge_noise
        self.ui_kinds = UI_KINDS

    def animate(self, t):
        for k in range(2):
            c, e = tex_torch(self.brick, t, k * 2.1)
            self.tex[self.T_TORCH + k] = c
            self.emi[self.T_TORCH + k] = e
        if self.kind == 'bloodcell':
            for i, kd in enumerate(UI_KINDS):
                c, e = ui_tex(kd, t + i * 0.37, self.hexbg)
                self.tex[self.T_UI + i] = c
                self.emi[self.T_UI + i] = e
            pulse = 0.5 + 0.5 * math.sin(t * 3)
            self.emi[self.T_END:self.T_END + 5] *= 1.0  # static
        else:
            c, e = wide_forge(self.rng, 192, self.brick, t)
            for i in range(3):
                self.tex[self.T_END + i] = c[:, i * 64:(i + 1) * 64]
                self.emi[self.T_END + i] = e[:, i * 64:(i + 1) * 64]

    def light(self, px, py, pz, dist, t, boost=1.0):
        L = np.zeros(px.shape + (3,), np.float32)
        base = 0.2 + 1.35 * np.exp(-dist * 0.26)
        L += (base * 0.9)[..., None] * np.array([1.0, 0.86, 0.72], np.float32)
        tc = np.array([1.0, 0.72, 0.42], np.float32)
        for (tx, ty, tz, ph) in self.torches:
            fl = 1 + 0.18 * math.sin(t * 11 + ph) + 0.1 * math.sin(t * 23.7 + ph * 3)
            d2 = (px - tx) ** 2 + (py - ty) ** 2 + (pz - tz) ** 2
            L += (1.2 * fl * np.exp(-d2 / 1.1))[..., None] * tc
        ex, ey, ez, ec, ei = self.end_light
        d2 = (px - ex) ** 2 + (py - ey) ** 2 + (pz - ez) ** 2
        fl = 1 + 0.15 * math.sin(t * 7)
        L += (ei * boost * fl * np.exp(-d2 / 3.0))[..., None] * np.array(ec, np.float32)
        fog = np.exp(-np.maximum(dist - 5, 0) * 0.13)
        return L * fog[..., None]


class Cam:
    def __init__(self, x, y, a, bob=0.0):
        self.x, self.y, self.a, self.bob = x, y, a, bob


def render_world(world, cam, t, sprites=(), particles=None, boost=1.0):
    tanf = math.tan(FOV / 2)
    f = (W / 2) / tanf
    hor = H / 2 + cam.bob
    camX = 2 * (np.arange(W, dtype=np.float32) + 0.5) / W - 1
    dx, dy = math.cos(cam.a), math.sin(cam.a)
    plx, ply = -dy * tanf, dx * tanf
    rdx = dx + plx * camX
    rdy = dy + ply * camX
    mx = np.full(W, int(cam.x))
    my = np.full(W, int(cam.y))
    ddx = np.abs(1 / np.where(rdx == 0, 1e-9, rdx))
    ddy = np.abs(1 / np.where(rdy == 0, 1e-9, rdy))
    stx = np.where(rdx < 0, -1, 1)
    sty = np.where(rdy < 0, -1, 1)
    sdx = np.where(rdx < 0, (cam.x - mx) * ddx, (mx + 1 - cam.x) * ddx)
    sdy = np.where(rdy < 0, (cam.y - my) * ddy, (my + 1 - cam.y) * ddy)
    hit = np.zeros(W, bool)
    side = np.zeros(W, np.int32)
    gx, gy = world.gx, world.gy
    for _ in range(90):
        act = ~hit
        if not act.any():
            break
        xs = act & (sdx < sdy)
        ys = act & ~(sdx < sdy)
        sdx = np.where(xs, sdx + ddx, sdx)
        mx = np.where(xs, mx + stx, mx)
        sdy = np.where(ys, sdy + ddy, sdy)
        my = np.where(ys, my + sty, my)
        side = np.where(xs, 0, np.where(ys, 1, side))
        mxc = np.clip(mx, 0, world.NX - 1)
        myc = np.clip(my, 0, world.NY - 1)
        solid = (gx[mxc, myc] > 0) | (mx != mxc) | (my != myc)
        hit |= act & solid
    mxc = np.clip(mx, 0, world.NX - 1)
    myc = np.clip(my, 0, world.NY - 1)
    perp = np.where(side == 0, sdx - ddx, sdy - ddy)
    perp = np.maximum(perp, 0.05)
    tid = np.where(side == 0, gx[mxc, myc], gy[mxc, myc])
    hx = cam.x + perp * rdx
    hy = cam.y + perp * rdy
    u = np.where(side == 0, hy, hx)
    u = u - np.floor(u)
    u = np.where((side == 0) & (rdx < 0), 1 - u, u)   # screen right is +y when looking +x
    u = np.where((side == 1) & (rdy > 0), 1 - u, u)
    ui = np.clip((u * 64).astype(np.int32), 0, 63)

    top = hor - f * (WALLH - CAMZ) / perp
    bot = hor + f * CAMZ / perp
    r = np.arange(H, dtype=np.float32)[:, None] + 0.5
    wallm = (r >= top) & (r < bot)
    floorm = r >= bot
    v = (r - top) / (bot - top)
    vi = np.clip((v * 64).astype(np.int32), 0, 63)

    col = world.tex[tid[None, :], vi, ui[None, :]]
    emi = world.emi[tid[None, :], vi, ui[None, :]]
    col = col * np.where(side == 0, 0.72, 1.0)[None, :, None]

    dist = np.broadcast_to(perp[None, :], (H, W)).copy()
    px = np.broadcast_to(hx[None, :], (H, W)).copy()
    py = np.broadcast_to(hy[None, :], (H, W)).copy()
    pz = (WALLH * (1 - v)).astype(np.float32)

    # floor
    rf = np.maximum(r - hor, 0.01)
    rowd = f * CAMZ / rf
    fx = cam.x + rowd * rdx[None, :]
    fy = cam.y + rowd * rdy[None, :]
    tu = ((fx * 2) % 1 * 64).astype(np.int32)
    tv = ((fy * 2) % 1 * 64).astype(np.int32)
    fcol = world.floor[tv, tu]
    cd = np.abs(fy - CY)
    carpet = cd < 0.55
    cu = ((fx * 1.0) % 1 * 64).astype(np.int32)
    cv = np.clip(((fy - CY + 0.55) / 1.1 * 64).astype(np.int32), 0, 63)
    ccol = world.carpet[cv, cu]
    fcol = np.where(carpet[..., None], ccol, fcol)
    fcol = np.where(((cd >= 0.49) & (cd < 0.55))[..., None], GOLD * 0.6, fcol)
    # ceiling
    rc = np.maximum(hor - r, 0.01)
    rowc = f * (WALLH - CAMZ) / rc
    cx_ = cam.x + rowc * rdx[None, :]
    cy_ = cam.y + rowc * rdy[None, :]
    ccl = world.ceil[((cy_ % 1) * 64).astype(np.int32), ((cx_ % 1) * 64).astype(np.int32)]
    ceilm = r < top

    col = np.where(floorm[..., None], fcol, col)
    col = np.where(ceilm[..., None], ccl, col)
    emi = np.where(wallm, emi, 0)
    dist = np.where(floorm, rowd, np.where(ceilm, rowc, dist))
    px = np.where(floorm, fx, np.where(ceilm, cx_, px))
    py = np.where(floorm, fy, np.where(ceilm, cy_, py))
    pz = np.where(floorm, 0.0, np.where(ceilm, WALLH, pz))

    L = world.light(px, py, pz, dist, t, boost)
    img = col * (L * (1 - emi[..., None]) + (emi * 1.25)[..., None])

    # sprites (far to near)
    zbuf = perp
    pux, puy = -dy, dx
    order = sorted(sprites, key=lambda s: -((s.x - cam.x) * dx + (s.y - cam.y) * dy))
    for s in order:
        ddx_, ddy_ = s.x - cam.x, s.y - cam.y
        depth = ddx_ * dx + ddy_ * dy
        if depth < 0.2 or s.alpha <= 0:
            continue
        lat = ddx_ * pux + ddy_ * puy
        sx = W / 2 + f * lat / (depth * tanf) * tanf
        sw = f * s.w / depth
        sh = f * s.h / depth
        scy = hor - f * (s.z - CAMZ) / depth
        x0, y0 = sx - sw / 2, scy - sh / 2
        c0, c1 = max(0, int(math.ceil(x0 - 0.5))), min(W, int(math.ceil(x0 + sw - 0.5)))
        r0, r1 = max(0, int(math.ceil(y0 - 0.5))), min(H, int(math.ceil(y0 + sh - 0.5)))
        if c0 >= c1 or r0 >= r1:
            continue
        cols = np.arange(c0, c1)
        rows = np.arange(r0, r1)
        th, tw = s.tex.shape[:2]
        tu_ = np.clip(((cols + 0.5 - x0) / sw * tw).astype(np.int32), 0, tw - 1)
        tv_ = np.clip(((rows + 0.5 - y0) / sh * th).astype(np.int32), 0, th - 1)
        sub = s.tex[tv_[:, None], tu_[None, :]]
        vis = (depth < zbuf[c0:c1])[None, :]
        a = sub[..., 3] * vis * s.alpha
        Ls = world.light(np.full((1, 1), s.x), np.full((1, 1), s.y), np.full((1, 1), s.z),
                         np.full((1, 1), depth), t, boost)[0, 0]
        c = sub[..., :3] * (Ls * (1 - s.emi) + s.emi * 1.15)
        reg = img[r0:r1, c0:c1]
        img[r0:r1, c0:c1] = reg * (1 - a[..., None]) + c * a[..., None]
    if particles is not None and len(particles):
        p = np.asarray(particles, np.float32)
        ddx_, ddy_ = p[:, 0] - cam.x, p[:, 1] - cam.y
        depth = ddx_ * dx + ddy_ * dy
        ok = depth > 0.2
        lat = ddx_ * pux + ddy_ * puy
        sx = (W / 2 + f * lat / np.maximum(depth, 0.2)).astype(np.int32)
        sy = (hor - f * (p[:, 2] - CAMZ) / np.maximum(depth, 0.2)).astype(np.int32)
        ok &= (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
        ok[ok] &= depth[ok] < zbuf[sx[ok]]
        heat = p[:, 3]
        for i in np.nonzero(ok)[0]:
            c = colormap(np.array([heat[i]]), [(0, (150, 30, 0)), (0.5, (255, 140, 20)), (1, (255, 240, 170))])[0]
            img[sy[i], sx[i]] = c
            if depth[i] < 2.5 and sx[i] + 1 < W:
                img[sy[i], sx[i] + 1] = c
    return img, zbuf, (f, hor, dx, dy, pux, puy)


def project(cam, proj, x, y, z):
    f, hor, dx, dy, pux, puy = proj
    ddx_, ddy_ = x - cam.x, y - cam.y
    depth = ddx_ * dx + ddy_ * dy
    lat = ddx_ * pux + ddy_ * puy
    return W / 2 + f * lat / depth, hor - f * (z - CAMZ) / depth, depth


# ----------------------------------------------------------------------------- vortex / flash / cream

class FX:
    def __init__(self, seed):
        rng = np.random.default_rng(seed)
        self.rng = rng
        self.pn = pnoise(256, 256, 1.1, rng)
        self.pn2 = pnoise(256, 256, 0.8, rng)
        self.ang = pnoise(1, 512, 1.0, rng)[0]
        self.ang2 = pnoise(1, 512, 0.6, rng)[0]
        self.redtex = pnoise(LH, LW, 1.05, rng)
        self.redtex2 = pnoise(LH, LW, 0.5, rng)
        self.speck = rng.random((LH, LW)).astype(np.float32)


def polar(cx, cy, sx=1.0):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32) + 0.5
    dx = (x - cx) / H / sx
    dy = (y - cy) / H
    r = np.sqrt(dx * dx + dy * dy) + 1e-4
    th = np.arctan2(dy, dx)
    return r, th


def vortex(fx, t, cx=W / 2, cy=H / 2):
    r, th = polar(cx, cy, 1.35)
    z = np.log(r)
    tw = th + 0.9 / (r * 6 + 0.35) + t * 1.6
    u = ((tw / (2 * np.pi)) * 3 % 1 * 256).astype(np.int32) % 256
    vv = ((z * 0.55 - t * 0.9) % 1 * 256).astype(np.int32) % 256
    n = fx.pn[vv, u]
    n2 = fx.pn2[(vv * 2) % 256, (u + 64) % 256]
    flame = 0.5 + 0.5 * np.sin(5 * tw + 7 * z - 6 * t + 4 * n)
    val = np.clip(0.55 * flame + 0.7 * n - 0.38, 0, 1)
    img = colormap(val, [(0, (8, 0, 0)), (0.35, (90, 6, 4)), (0.6, (190, 30, 10)), (0.8, (240, 110, 20)),
                         (1, (255, 200, 70))])
    # jagged gold rings flowing outward
    ai = ((th / (2 * np.pi) + 0.5) * 511).astype(np.int32) % 512
    ring_ph = z * 1.25 - t * 1.4 + 0.35 * fx.ang[ai] + 0.25 * n2
    rp = ring_ph % 1
    ring = (rp < 0.07 + 0.05 * fx.ang2[ai])
    rc = colormap(np.clip(1.4 - rp * 10 + 0.4 * n, 0, 1), [(0, (120, 60, 5)), (0.5, (220, 160, 40)),
                                                            (1, (255, 230, 120))])
    img = np.where(ring[..., None], rc, img)
    img *= sstep(0.02, 0.25, r)[..., None] * 0.9 + 0.1
    img *= (1 - 0.6 * sstep(0.7, 1.4, r))[..., None]
    return img


def starburst(fx, img, t, k, cx=W / 2, cy=H / 2):
    """k: 0..1 growth of the bright burst."""
    if k <= 0:
        return img
    r, th = polar(cx, cy, 1.0)
    ai = ((th / (2 * np.pi) + 0.5) * 511).astype(np.int32) % 512
    spk = np.abs(np.sin(11 * th + t * 3)) ** 6 * 0.6 + np.abs(np.sin(17 * th - t * 5)) ** 10 * 0.5 + \
        0.5 * fx.ang2[ai]
    R = 0.03 + 0.55 * k ** 1.6
    b = np.clip(1 - r / (R * (0.55 + 0.9 * spk)), 0, 1)
    core = colormap(b, [(0, (0, 0, 0)), (0.2, (230, 100, 10)), (0.5, (255, 200, 60)), (1, (255, 250, 210))])
    return np.where((b > 0)[..., None], np.maximum(img, core * 1.0), img)


def cream_blob(fx, img, t, k, cx=W / 2, cy=H / 2):
    if k <= 0:
        return img
    r, th = polar(cx, cy, 1.2)
    ai = ((th / (2 * np.pi) + 0.5) * 511).astype(np.int32) % 512
    R = 1.4 * k ** 1.5 * (1 + 0.18 * (fx.ang[ai] - 0.5) + 0.08 * np.sin(13 * th))
    m = r < R
    cr = cream(fx, t)
    return np.where(m[..., None], cr, img)


def cream(fx, t):
    rng = np.random.default_rng(int(t * 1000))
    sp = rng.random((H, W)).astype(np.float32)
    n = fx.pn[(np.arange(H)[:, None] * 3 + int(t * 50)) % 256, (np.arange(W)[None, :] * 2) % 256]
    base = colormap(np.clip(0.55 + 0.45 * n - 0.3 * (sp < 0.12) - 0.15 * (sp > 0.97), 0, 1),
                    [(0, (225, 150, 50)), (0.4, (240, 205, 120)), (0.75, (250, 235, 180)), (1, (255, 250, 228))])
    return base


# ----------------------------------------------------------------------------- wordmark

GLYPHS = {
    'B': (7.8, [[(0.8, 0), (0.8, 12)], [(0.8, 0.3), (4.6, 0.3), (6.0, 1.6), (6.0, 4.2), (4.6, 5.6), (0.8, 5.6)],
                [(0.8, 5.6), (5.2, 5.6), (6.8, 7.2), (6.8, 10.4), (5.2, 11.8), (0.8, 11.8)]]),
    'L': (7.0, [[(0.8, 0), (0.8, 11.8), (6.4, 11.8), (6.8, 10.4)]]),
    'O': (8.0, [[(2.2, 0.3), (5.4, 0.3), (7.0, 1.9), (7.0, 10.1), (5.4, 11.7), (2.2, 11.7), (0.8, 10.1),
                 (0.8, 1.9), (2.2, 0.3)]]),
    'D': (8.0, [[(0.8, 0), (0.8, 12)], [(0.8, 0.3), (4.4, 0.3), (7.0, 2.9), (7.0, 9.1), (4.4, 11.7),
                                         (0.8, 11.7)]]),
    'C': (7.6, [[(6.9, 2.2), (5.4, 0.3), (2.2, 0.3), (0.8, 1.9), (0.8, 10.1), (2.2, 11.7), (5.4, 11.7),
                 (6.9, 9.9)]]),
    'E': (7.3, [[(0.8, 0), (0.8, 12)], [(0.8, 0.3), (6.3, 0.3), (6.7, 1.8)], [(0.8, 5.8), (4.8, 5.8)],
                [(0.8, 11.7), (6.3, 11.7), (6.8, 10.2)]]),
    'W': (10.2, [[(0.4, 0), (2.6, 11.8), (4.9, 3.6), (7.2, 11.8), (9.4, 0)]]),
    'R': (8.0, [[(0.8, 0), (0.8, 12)], [(0.8, 0.3), (4.8, 0.3), (6.3, 1.8), (6.3, 4.4), (4.8, 6.0), (0.8, 6.0)],
                [(3.0, 6.0), (7.2, 11.9)]]),
    'K': (8.0, [[(0.8, 0), (0.8, 12)], [(6.9, 0), (1.0, 6.4)], [(2.9, 4.4), (7.2, 11.9)]]),
}
STEMS = {'B': [0.8], 'L': [0.8], 'D': [0.8], 'E': [0.8], 'R': [0.8], 'K': [0.8]}


def hull(pts):
    pts = sorted(set(pts))
    if len(pts) <= 2:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0:
            up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def wordmark(text, accent, height, rng, ss=4):
    """Returns (mask float HxW, accent mask, letter-top y offset) at target pixel size."""
    s = height / 12.0 * ss
    nib_l, nib_s, ang = 2.6, 0.34, math.radians(36)
    ax, ay = math.cos(ang), -math.sin(ang)
    bx, by = -ay, ax
    corners = [(ax * nib_l / 2 + bx * nib_s / 2, ay * nib_l / 2 + by * nib_s / 2),
               (ax * nib_l / 2 - bx * nib_s / 2, ay * nib_l / 2 - by * nib_s / 2),
               (-ax * nib_l / 2 + bx * nib_s / 2, -ay * nib_l / 2 + by * nib_s / 2),
               (-ax * nib_l / 2 - bx * nib_s / 2, -ay * nib_l / 2 - by * nib_s / 2)]
    gap = 1.15
    total = sum(GLYPHS[c][0] for c in text) + gap * (len(text) - 1) + 4
    Wp, Hp = int(total * s), int(18 * s)
    im = Image.new('L', (Wp, Hp), 0)
    ia = Image.new('L', (Wp, Hp), 0)
    d = ImageDraw.Draw(im)
    da = ImageDraw.Draw(ia)
    ox, oy = 2.0, 3.0
    for i, ch in enumerate(text):
        adv, strokes = GLYPHS[ch]
        oy = 3.0 + rng.uniform(-0.35, 0.35)
        extra = []
        for sx_ in STEMS.get(ch, []):     # gothic thorns on stems
            extra.append([(sx_ + 0.2, 0.9), (sx_ - 1.0, -0.5)])
            extra.append([(sx_ - 0.1, 11.4), (sx_ - 1.2, 12.6)])
        if ch in 'OC':
            extra.append([(1.4, 1.0), (0.2, -0.4)])
        if ch == 'W':
            extra.append([(4.9, 3.8), (4.9, 1.6)])
        for st in strokes + extra:
            thin = st in extra
            for (p0, p1) in zip(st[:-1], st[1:]):
                pts = []
                k = 0.55 if thin else 1.0
                for (cx_, cy_) in corners:
                    for (qx, qy) in (p0, p1):
                        pts.append(((ox + qx + cx_ * k) * s, (oy + qy + cy_ * k) * s))
                poly = hull(pts)
                d.polygon(poly, fill=255)
                if ch == accent[1] and i == accent[0]:
                    da.polygon(poly, fill=255)
        ox += adv + gap
    m = np.asarray(im, np.float32) / 255
    ma = np.asarray(ia, np.float32) / 255
    # chisel / rough edges: warp by noise
    hh, ww = m.shape
    n1 = pnoise(-(-hh // ss), -(-ww // ss), 1.15, rng)
    n2 = pnoise(-(-hh // ss), -(-ww // ss), 1.15, rng)
    n1 = np.kron(n1, np.ones((ss, ss)))[:hh, :ww]
    n2 = np.kron(n2, np.ones((ss, ss)))[:hh, :ww]
    yy, xx = np.mgrid[0:hh, 0:ww]
    amp = 2.2 * ss
    sy = np.clip((yy + (n1 - 0.5) * 2 * amp).astype(int), 0, hh - 1)
    sx = np.clip((xx + (n2 - 0.5) * 2 * amp).astype(int), 0, ww - 1)
    m = m[sy, sx]
    ma = ma[sy, sx]
    hh2, ww2 = hh // ss, ww // ss
    m = m[:hh2 * ss, :ww2 * ss].reshape(hh2, ss, ww2, ss).mean((1, 3))
    ma = ma[:hh2 * ss, :ww2 * ss].reshape(hh2, ss, ww2, ss).mean((1, 3))
    # tiny random erosion nicks
    nick = rng.random(m.shape) < 0.012
    m = np.where(nick & (m < 0.95), 0, m)
    mb = m > 0.5
    mab = ma > 0.5
    hh2, ww2 = mb.shape
    # horror-style jags: drips off bottom edges, thorns off top edges
    bottom = mb & ~np.roll(mb, -1, 0)
    top = mb & ~np.roll(mb, 1, 0)
    for (edge, dirn, rate, lmin, lmax) in ((bottom, 1, 0.09, 2, 8), (top, -1, 0.05, 2, 5)):
        ys, xs = np.nonzero(edge)
        pick = rng.random(len(xs)) < rate
        for y0, x0 in zip(ys[pick], xs[pick]):
            ln = rng.integers(lmin, lmax + 1)
            for k in range(1, ln + 1):
                yy_ = y0 + dirn * k
                if 0 <= yy_ < hh2:
                    wdt = 1 if k > ln * 0.5 else 2
                    mb[yy_, x0:x0 + wdt] = True
                    if mab[y0, x0]:
                        mab[yy_, x0:x0 + wdt] = True
    return mb.astype(np.float32), mab.astype(np.float32), 3.0 * s / ss, height


def colorize_wordmark(m, ma, top, height, red_amt, rng):
    h, w = m.shape
    y = np.arange(h, dtype=np.float32)[:, None]
    v = np.clip((y - top) / height, 0, 1) * np.ones((1, w), np.float32)
    gold = colormap(v, [(0, (255, 248, 190)), (0.2, (250, 215, 100)), (0.45, (205, 145, 35)),
                        (0.6, (150, 95, 15)), (0.72, (230, 180, 60)), (1, (120, 70, 10))])
    red = colormap(v, [(0, (255, 120, 90)), (0.3, (215, 30, 18)), (0.7, (140, 8, 5)), (1, (80, 0, 0))])
    grain = pnoise(h, w, 1.2, rng)[..., None]
    gold = gold * (0.85 + 0.3 * grain)
    red = red * (0.85 + 0.3 * grain)
    col = np.where(ma[..., None] > 0, red, gold)
    if red_amt > 0:
        col = lerp(col, red * 1.05, red_amt)
    mb = m > 0
    # bevel: light from top-left
    up = np.roll(mb, 2, 0) & np.roll(mb, 2, 1)
    dn = np.roll(mb, -2, 0) & np.roll(mb, -2, 1)
    col = np.where((mb & ~up)[..., None], np.minimum(col * 1.35 + 0.06, 1), col)
    col = np.where((mb & ~dn)[..., None], col * 0.55, col)
    outline = dilate(mb, 2) & ~mb
    rgba = np.zeros((h, w, 4), np.float32)
    rgba[outline] = [0.1, 0.02, 0.0, 1]
    rgba[mb, :3] = col[mb]
    rgba[mb, 3] = 1
    return rgba


def blit(dst, src, x, y):
    h, w = src.shape[:2]
    H_, W_ = dst.shape[:2]
    x, y = int(round(x)), int(round(y))
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W_, x + w), min(H_, y + h)
    if x0 >= x1 or y0 >= y1:
        return
    s = src[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[..., 3:4]
    dst[y0:y1, x0:x1] = dst[y0:y1, x0:x1] * (1 - a) + s[..., :3] * a


def text_rgba(txt, fnt, fill, outline=(25, 5, 2), ow=2):
    d0 = ImageDraw.Draw(Image.new('L', (1, 1)))
    bb = d0.textbbox((0, 0), txt, font=fnt)
    w, h = bb[2] - bb[0] + ow * 2 + 4, bb[3] - bb[1] + ow * 2 + 4
    im = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(im)
    d.fontmode = '1'
    d.text((ow + 2 - bb[0], ow + 2 - bb[1]), txt, font=fnt, fill=255)
    m = np.asarray(im) > 127
    rgba = np.zeros((h, w, 4), np.float32)
    o = dilate(m, ow) & ~m
    rgba[o] = list(np.array(outline) / 255) + [1]
    y = np.arange(h, dtype=np.float32)[:, None] / h * np.ones((1, w))
    if isinstance(fill, str) and fill == 'gold':
        c = colormap(y, [(0, (255, 240, 170)), (0.45, (235, 185, 70)), (1, (160, 100, 20))])
    else:
        c = np.broadcast_to(np.array(fill, np.float32) / 255, (h, w, 3))
    rgba[m, :3] = c[m]
    rgba[m, 3] = 1
    return rgba


# ----------------------------------------------------------------------------- video config

CFG = {
    'bloodcell': dict(
        word='BLOODCELL', accent=(5, 'C'), seed=11,
        cam_end=31.0, emblem=(33.0, CY, 0.52, 0.92), corridor_end=7.0,
        tagline=['One Blood app. Every platform.'],
        items=['Linux', 'Windows', 'macOS', 'Web', 'Android', 'iOS', 'Terminal'],
        sub=None),
    'bloodwork': dict(
        word='BLOODWORK', accent=(5, 'W'), seed=23,
        cam_end=29.6, emblem=(31.7, CY, 0.9, 0.72), corridor_end=7.0,
        tagline=['Design it.', 'Write it in Blood.', 'Run it everywhere.'],
        items=None, sub='The visual RAD IDE for Blood'),
}

# timeline (seconds)
T_PORTAL = 6.9
T_VORTEX = 8.4
T_BURST = 9.9
T_FLASH = 10.9
T_LOGO = 11.7
T_TAG = 14.4
T_MELT = 17.0
T_END = 19.2


class Video:
    def __init__(self, name):
        self.name = name
        c = CFG[name]
        self.c = c
        self.world = World(name, c['seed'])
        self.fx = FX(c['seed'] + 1)
        rng = np.random.default_rng(c['seed'] + 2)
        self.rng = rng
        self.emb = emblem_cell() if name == 'bloodcell' else emblem_work()
        self.anvil = anvil_sprite()
        # camera speed profile
        ts = np.linspace(0, c['corridor_end'], 2000)
        vel = sstep(0, 0.9, ts) * (1 - 0.82 * sstep(c['corridor_end'] - 2.2, c['corridor_end'], ts))
        xs = np.concatenate([[0], np.cumsum((vel[1:] + vel[:-1]) / 2 * np.diff(ts))])
        self.ts = ts
        self.xs = 1.5 + xs / xs[-1] * (c['cam_end'] - 1.5)
        self.vel_end = (c['cam_end'] - 1.5) / xs[-1] * vel[-1]
        # wordmark
        m, ma, top, hgt = wordmark(c['word'], c['accent'], 78, rng)
        self.wm = (m, ma, top, hgt)
        self.wm_cache = {}
        self.f_tag = font(F_SERIF, 24 if name == 'bloodcell' else 19)
        self.f_item = font(F_SERIF, 13)
        self.f_sub = font(F_SANS, 14)
        # melt per-column parameters (2px columns)
        ncol = LW // 2
        wave_ = pnoise(1, ncol, 1.6, rng)[0]
        self.melt_delay = wave_ * 0.45 + rng.random(ncol) * 0.1
        self.melt_speed = 0.8 + 0.5 * rng.random(ncol)
        # sparks (bloodwork)
        self.sparks = []
        if name == 'bloodwork':
            for tb in (5.55, 6.15, 6.75, 7.35):
                for _ in range(34):
                    a = rng.random() * 2 * math.pi
                    sp = 0.4 + rng.random() * 0.9
                    self.sparks.append((tb, math.cos(a) * sp, math.sin(a) * sp, 0.9 + rng.random() * 1.4,
                                        0.5 + rng.random() * 0.6))
        self.ui_pass_times = []

    # ---- camera
    def cam_x(self, t):
        ce = self.c['corridor_end']
        if t <= ce:
            return float(np.interp(t, self.ts, self.xs))
        return self.c['cam_end'] + self.vel_end * (t - ce) * 0.6

    def camera(self, t):
        x = self.cam_x(t)
        sp = sstep(0, 0.9, t) * (1 - sstep(self.c['corridor_end'] - 1.5, self.c['corridor_end'], t))
        bob = 1.6 * math.sin(x * 2 * math.pi / 1.35) * sp
        a = 0.018 * math.sin(t * 0.8) * sp
        return Cam(x, CY + 0.04 * math.sin(t * 0.6), a, bob)

    def sprites(self, t, emb_alpha=1.0):
        ex, ey, ez, es = self.c['emblem']
        bobz = 0.03 * math.sin(t * 2.2)
        sp = [Sprite(ex, ey, ez + bobz, es, es, self.emb, emi=0.75, alpha=emb_alpha)]
        if self.name == 'bloodwork':
            sp.append(Sprite(31.75, CY, 0.25, 0.78, 0.52, self.anvil, emi=0.1))
            panels = [('palette', 6.8, -0.95), ('inspector', 11.0, 0.95), ('form', 15.2, -0.95),
                      ('code', 19.4, 0.95)]
            for i, (k, px, off) in enumerate(panels):
                tex = ide_panel(k, t)
                sp.append(Sprite(px, CY + off, 0.6 + 0.03 * math.sin(t * 1.7 + i), 1.05, 0.8, tex, emi=0.8,
                                 alpha=0.95))
        return sp

    def particles(self, t):
        if self.name != 'bloodwork':
            return None
        out = []
        for (tb, vx, vy, vz, life) in self.sparks:
            dt = t - tb
            if 0 <= dt < life:
                out.append((31.75 + vx * dt * 0.8, CY + vy * dt, 0.5 + vz * dt - 2.6 * dt * dt,
                            1 - dt / life))
        # embers from forge
        r = np.random.default_rng(5)
        for i in range(40):
            ph = r.random()
            per = 2.0 + r.random()
            dt = ((t / per + ph) % 1) * per
            out.append((33.6 - r.random() * 0.6, CY - 1 + r.random() * 2 + 0.1 * math.sin(t * 2 + i),
                        0.1 + dt * 0.45, max(0, 0.8 - dt / per)))
        return [p for p in out if p[2] > 0]

    # ---- scenes
    def world_frame(self, t, emb_alpha=1.0, boost=1.0):
        self.world.animate(t)
        cam = self.camera(t)
        img, zbuf, proj = render_world(self.world, cam, t, self.sprites(t, emb_alpha), self.particles(t), boost)
        return img, cam, proj

    def portal(self, t):
        p = sstep(T_PORTAL, T_VORTEX, t)
        flare = sstep(T_PORTAL, T_PORTAL + 0.35, t) * (1 - sstep(T_PORTAL + 0.5, T_PORTAL + 1.0, t))
        img, cam, proj = self.world_frame(t, emb_alpha=1 - sstep(T_PORTAL + 0.4, T_PORTAL + 0.9, t),
                                          boost=1 + 2.5 * flare)
        ex, ey, ez, es = self.c['emblem']
        cx, cy, depth = project(cam, proj, ex, ey, ez)
        cx = lerp(cx, W / 2, p)
        cy = lerp(cy, H / 2, p)
        ry = lerp(0.0, 1.6, p ** 2.0) * H + 0.0
        if ry < 1:
            return img
        r, th = polar(cx, cy, 1.4)
        ai = ((th / (2 * np.pi) + 0.5) * 511).astype(np.int32) % 512
        R = ry / H * (1 + 0.05 * (self.fx.ang[ai] - 0.5) * 2 + 0.02 * np.sin(th * 9 + t * 8))
        inside = r < R
        rim = (r >= R) & (r < R * 1.08 + 0.004)
        # blood surface
        n = self.fx.pn[(np.arange(H)[:, None] * 2 + int(t * 40)) % 256, (np.arange(W)[None, :] + int(t * 15)) % 256]
        rip = 0.5 + 0.5 * np.sin(r / max(R.mean(), 0.01) * 18 - t * 9)
        val = np.clip(0.35 + 0.45 * n + 0.2 * rip, 0, 1)
        blood = colormap(val, [(0, (40, 0, 0)), (0.45, (140, 8, 6)), (0.75, (210, 25, 15)), (1, (250, 80, 50))])
        mixv = sstep(T_PORTAL + 0.8, T_VORTEX - 0.05, t)
        inner = blood if mixv <= 0 else lerp(blood, vortex(self.fx, t - T_VORTEX, cx, cy), mixv)
        img = np.where(inside[..., None], inner, img)
        img = np.where(rim[..., None], colormap(np.clip(1 - (r - R) / (R * 0.08 + 0.004), 0, 1),
                                                [(0, (90, 5, 3)), (0.6, (220, 150, 40)),
                                                 (1, (255, 230, 120))]), img)
        return img

    def logo_bg(self, t):
        fx = self.fx
        n = fx.redtex
        n2 = fx.redtex2
        rng = np.random.default_rng(int(t * 997))
        g = rng.random((LH, LW)).astype(np.float32)
        v = np.clip(0.55 * n + 0.45 * n2 - 0.25 + 0.15 * (g - 0.5), 0, 1)
        bg = colormap(v, [(0, (6, 1, 1)), (0.35, (36, 5, 4)), (0.6, (78, 10, 7)), (0.8, (120, 18, 10)),
                          (1, (160, 30, 15))])
        bg[fx.speck > 0.985] *= 1.9
        return np.clip(bg, 0, 1)

    def wordmark_rgba(self, red_amt):
        key = round(red_amt, 2)
        if key not in self.wm_cache:
            m, ma, top, hgt = self.wm
            self.wm_cache[key] = colorize_wordmark(m, ma, top, hgt, red_amt, np.random.default_rng(3))
        return self.wm_cache[key]

    def card(self, t):
        """Logo + tagline at LW x LH (before melt)."""
        img = self.logo_bg(t)
        red_amt = sstep(T_MELT, T_MELT + 0.45, t)
        wm = self.wordmark_rgba(red_amt)
        h, w = wm.shape[:2]
        m, ma, top, hgt = self.wm
        up = sstep(T_TAG, T_TAG + 0.5, t)
        cy = lerp(LH / 2, LH * 0.33, up)
        x0 = (LW - w) / 2
        y0 = cy - top - hgt / 2
        shadow = np.zeros_like(wm)
        shadow[..., 3] = wm[..., 3] * 0.75
        blit(img, shadow, x0 + 5, y0 + 6)
        blit(img, wm, x0, y0)
        # accent drip under the red letter
        ys, xs = np.nonzero(ma > 0)
        if len(xs):
            dx_ = int(xs.min() + (0.86 if self.name == 'bloodcell' else 0.72) * (xs.max() - xs.min()))
            colm = np.nonzero(ma[:, dx_] > 0)[0]
            ys = colm if len(colm) else ys
            dl = 4 + 18 * sstep(T_LOGO + 0.3, T_LOGO + 2.5, t)
            byy = y0 + ys.max()
            for yy in range(int(dl)):
                wdt = 1 if yy < dl - 4 else 2
                img[int(byy + yy), int(x0 + dx_ - wdt):int(x0 + dx_ + wdt + 1)] = [0.62, 0.02, 0.02]
            yb = int(byy + dl)
            img[yb - 1:yb + 3, int(x0 + dx_ - 2):int(x0 + dx_ + 3)] = [0.75, 0.05, 0.04]
            img[yb - 1, int(x0 + dx_ - 1)] = [1.0, 0.6, 0.5]
        # shimmer sweep
        sw = (t - (T_LOGO + 0.6)) / 1.1
        if 0 < sw < 1:
            xx = np.arange(LW)[None, :]
            yy = np.arange(LH)[:, None]
            band = np.abs((xx - (x0 + sw * w * 1.3 - 0.15 * w)) + (yy - cy) * 0.6) < 10
            region = band & (np.pad(wm[..., 3], ((max(0, int(y0)), 0), (int(x0), 0)))[:LH, :LW] > 0) \
                if False else band
            sub = img[int(y0):int(y0) + h, int(x0):int(x0) + w]
            bm = band[int(y0):int(y0) + h, int(x0):int(x0) + w] & (m[:sub.shape[0], :sub.shape[1]] > 0)
            sub[bm] = np.minimum(sub[bm] * 1.5 + 0.15, 1)
        # tagline
        if t >= T_TAG + 0.3:
            k = red_amt
            if self.name == 'bloodcell':
                tl = text_rgba(self.c['tagline'][0], self.f_tag, 'gold')
                a = sstep(T_TAG + 0.3, T_TAG + 0.6, t)
                tl[..., 3] *= a
                if k > 0:
                    tl[..., :3] = lerp(tl[..., :3], tl[..., :3] * np.array([1.0, 0.2, 0.15]), k)
                blit(img, tl, (LW - tl.shape[1]) / 2, LH * 0.52)
                items = self.c['items']
                parts = []
                for i, it in enumerate(items):
                    ti = T_TAG + 0.8 + i * 0.22
                    if t >= ti:
                        parts.append(text_rgba(it, self.f_item, (250, 232, 190)))
                    else:
                        parts.append(None)
                rends = [text_rgba(it, self.f_item, (250, 232, 190)) for it in items]
                dot = text_rgba('♦', self.f_item, (205, 25, 15), ow=1)
                total = sum(r_.shape[1] for r_ in rends) + dot.shape[1] * (len(items) - 1) + 4 * 2 * (len(items) - 1)
                x = (LW - total) / 2
                y = LH * 0.66
                for i, r_ in enumerate(rends):
                    if parts[i] is not None:
                        rr = r_.copy()
                        if k > 0:
                            rr[..., :3] = lerp(rr[..., :3], rr[..., :3] * np.array([1.0, 0.25, 0.2]), k)
                        blit(img, rr, x, y)
                    x += r_.shape[1] + 4
                    if i < len(items) - 1:
                        if parts[i + 1] is not None:
                            blit(img, dot, x, y + 1)
                        x += dot.shape[1] + 4
            else:
                rends = [text_rgba(s, self.f_tag, 'gold') for s in self.c['tagline']]
                total = sum(r_.shape[1] for r_ in rends) + 12 * (len(rends) - 1)
                x = (LW - total) / 2
                for i, r_ in enumerate(rends):
                    ti = T_TAG + 0.4 + i * 0.55
                    if t >= ti:
                        rr = r_.copy()
                        if k > 0:
                            rr[..., :3] = lerp(rr[..., :3], rr[..., :3] * np.array([1.0, 0.2, 0.15]), k)
                        rr[..., 3] *= sstep(ti, ti + 0.12, t)
                        blit(img, rr, x, LH * 0.52)
                    x += r_.shape[1] + 12
                if t >= T_TAG + 2.0:
                    s = text_rgba(self.c['sub'], self.f_sub, (250, 232, 190))
                    if k > 0:
                        s[..., :3] = lerp(s[..., :3], s[..., :3] * np.array([1.0, 0.25, 0.2]), k)
                    s[..., 3] *= sstep(T_TAG + 2.0, T_TAG + 2.3, t)
                    blit(img, s, (LW - s.shape[1]) / 2, LH * 0.66)
        # entry overexposure
        ent = 1 - sstep(T_LOGO, T_LOGO + 0.45, t)
        if ent > 0:
            img = img + ent * np.array([1.0, 0.9, 0.6], np.float32) * 0.9
        flick = 1 + 0.04 * math.sin(t * 31) * math.sin(t * 7)
        return np.clip(img * flick, 0, 1)

    def melt(self, src, t):
        tm = t - (T_MELT + 0.35)
        if tm <= 0:
            return src
        ncol = LW // 2
        tt = np.clip(tm - self.melt_delay, 0, None)
        off = (tt * self.melt_speed) ** 1.7 * LH * 0.95 + tt * 40
        off = np.repeat(off, 2)[:LW]
        y = np.arange(LH, dtype=np.float32)[:, None]
        srcy = y - off[None, :]
        valid = srcy >= 0
        xi = np.broadcast_to(np.arange(LW)[None, :], (LH, LW))
        out = src[np.clip(srcy, 0, LH - 1).astype(np.int32), xi]
        out = np.where(valid[..., None], out, 0)
        # blood trail above the front
        k = off[None, :] - y
        fade = 1 - sstep(1.0, 1.65, tm)
        trail = np.where(~valid, np.exp(-k / 110.0) * 0.95 + 0.15, 0) * fade
        front = (~valid) & (k < 4)
        blood = np.array([0.55, 0.02, 0.02], np.float32)
        out = out + trail[..., None] * blood
        out = np.where(front[..., None] & (fade > 0.05), np.array([0.85, 0.08, 0.05]) * fade, out)
        out = out * (1 - 0.6 * sstep(0.6, 1.5, tm))
        return np.clip(out, 0, 1)

    def frame(self, t):
        """Returns uint8 OH x OW x 3."""
        if t < T_PORTAL:
            img, _, _ = self.world_frame(t)
            img = img * sstep(0, 0.6, t)
            return self.finish(img, 4)
        if t < T_VORTEX:
            return self.finish(self.portal(t), 4, shake=sstep(T_PORTAL + 0.5, T_VORTEX, t) * 1.5, t=t)
        if t < T_FLASH:
            img = vortex(self.fx, t - T_VORTEX)
            k = sstep(T_BURST, T_FLASH - 0.15, t)
            img = starburst(self.fx, img, t, k)
            img = cream_blob(self.fx, img, t, sstep(T_FLASH - 0.38, T_FLASH, t))
            return self.finish(img, 4, shake=1.5 + 2.5 * k, t=t)
        if t < T_LOGO:
            img = cream(self.fx, t)
            wf = 1 - sstep(T_FLASH, T_FLASH + 0.12, t)
            img = img * (1 - wf) + wf
            return self.finish(img, 4, shake=3 * (1 - sstep(T_FLASH, T_FLASH + 0.4, t)), t=t)
        img = self.card(t)
        if t >= T_MELT:
            img = self.melt(img, t)
        return self.finish(img, 2)

    def finish(self, img, k, shake=0.0, t=0.0):
        img = img.astype(np.float32)
        if shake > 0:
            r = np.random.default_rng(int(t * 1000))
            sx, sy = r.integers(-int(shake), int(shake) + 1, 2) if shake >= 1 else (0, 0)
            img = np.roll(np.roll(img, sy, 0), sx, 1)
        q = quantize(img)
        out = upscale(q, k)
        return (np.clip(out, 0, 1) * 255).astype(np.uint8)

    # times when the camera passes each pillar (for sound sync)
    def pass_times(self, xs):
        out = []
        for x in xs:
            i = np.searchsorted(self.xs, x - 1.2)
            if i < len(self.ts):
                out.append(float(self.ts[i]))
        return out


# ----------------------------------------------------------------------------- audio

def tarr(d):
    return np.arange(int(d * SR), dtype=np.float64) / SR


def fft_filter(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if hi:
        g /= np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        g /= np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g, len(x))


def stft_bandpass(x, fc_fn, q=1.5, n=2048, hop=512):
    win = np.hanning(n)
    out = np.zeros(len(x) + n)
    norm = np.zeros(len(x) + n)
    f = np.fft.rfftfreq(n, 1 / SR)
    xp = np.concatenate([x, np.zeros(n)])
    for s in range(0, len(x), hop):
        seg = xp[s:s + n] * win
        fc = fc_fn((s + n / 2) / SR)
        bw = fc / q
        g = np.exp(-0.5 * ((f - fc) / bw) ** 2)
        y = np.fft.irfft(np.fft.rfft(seg) * g, n) * win
        out[s:s + n] += y
        norm[s:s + n] += win ** 2
    return (out / np.maximum(norm, 1e-6))[:len(x)]


def saw(f, t, ph=0.0):
    return 2 * ((f * t + ph) % 1) - 1


def adsr(n, a, r, sus_end=None):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    nr = max(1, int(r * SR))
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


class Mix:
    def __init__(self, dur):
        self.n = int(dur * SR)
        self.dry = np.zeros((self.n, 2))
        self.wet = np.zeros((self.n, 2))

    def add(self, sig, t0, gain=1.0, pan=0.0, rev=0.3):
        i0 = int(t0 * SR)
        if i0 >= self.n:
            return
        sig = sig[:self.n - i0]
        if sig.ndim == 1:
            l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
            st = np.stack([sig * l, sig * r], -1) * math.sqrt(2)
        else:
            st = sig
        self.dry[i0:i0 + len(sig)] += st * gain
        self.wet[i0:i0 + len(sig)] += st * gain * rev

    def render(self, rng):
        L = int(3.2 * SR)
        tt = np.arange(L) / SR
        out = self.dry.copy()
        for c in range(2):
            ir = rng.standard_normal(L) * np.exp(-tt / 0.75)
            ir = fft_filter(ir, lo=120, hi=5000, order=1)
            ir[:int(0.02 * SR)] = 0
            ir /= np.sqrt((ir ** 2).sum())
            n = 1 << int(math.ceil(math.log2(self.n + L)))
            y = np.fft.irfft(np.fft.rfft(self.wet[:, c], n) * np.fft.rfft(ir, n), n)[:self.n]
            out[:, c] += y * 0.9
        out = np.tanh(out * 1.1) / np.tanh(1.1)
        out /= max(1e-6, np.abs(out).max()) / 0.84
        return out


def organ(freqs, dur, rng, bend=None):
    t = tarr(dur)
    sig = np.zeros_like(t)
    bars = [(0.5, 0.55), (1, 1.0), (2, 0.7), (3, 0.45), (4, 0.5), (6, 0.25), (8, 0.22)]
    pb = np.ones_like(t) if bend is None else bend(t)
    for fq in freqs:
        for det in (0.9985, 1.0015):
            ph = 2 * np.pi * np.cumsum(fq * det * pb) / SR
            for h, a in bars:
                if fq * h < 9000:
                    sig += a * np.sin(ph * h + rng.random() * 6)
    sig *= 1 + 0.08 * np.sin(2 * np.pi * 5.5 * t)
    click = rng.standard_normal(len(t)) * np.exp(-t / 0.008) * 0.6
    return (sig / (len(freqs) * 6) + click * 0.05)


def thump(f0, f1, dur, decay):
    t = tarr(dur)
    f = f1 + (f0 - f1) * np.exp(-t / (decay * 0.3))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / decay) * np.clip(t / 0.003, 0, 1)


def noise_burst(rng, dur, decay, lo=None, hi=None):
    t = tarr(dur)
    return fft_filter(rng.standard_normal(len(t)), lo, hi) * np.exp(-t / decay)


def bell(f, dur, decay, rng, inharm=(1, 2.76, 5.4, 8.93)):
    t = tarr(dur)
    s = np.zeros_like(t)
    for i, k in enumerate(inharm):
        s += np.sin(2 * np.pi * f * k * t + rng.random() * 6) * np.exp(-t / (decay / (1 + i * 0.8))) / (1 + i)
    return s * np.clip(t / 0.002, 0, 1)


def soundtrack(v, path):
    rng = np.random.default_rng(v.c['seed'] + 99)
    dur = T_END
    mix = Mix(dur)
    t = tarr(T_FLASH + 1.5)
    # drone: D minor cluster of detuned saws, low-passed, swelling
    dr = np.zeros_like(t)
    for f, a in [(36.71, 1.0), (55.0, 0.7), (73.42, 0.55), (87.31, 0.25), (110.0, 0.2)]:
        for det in (-0.18, 0.0, 0.21):
            dr += a * saw(f + det, t, rng.random())
    dr = stft_bandpass(dr, lambda tt: 90 + 50 * tt + 500 * sstep(T_PORTAL - 1, T_FLASH, tt) ** 2, q=0.7)
    env = sstep(0, 2.0, t) * (0.55 + 0.45 * sstep(T_PORTAL - 1, T_FLASH, t)) * (1 - sstep(T_FLASH, T_FLASH + 0.4, t))
    env *= 1 + 0.15 * np.sin(2 * np.pi * 0.23 * t)
    mix.add(dr * env * 0.16, 0, pan=0, rev=0.25)
    # high eerie shimmer
    sh = (np.sin(2 * np.pi * 587.3 * t) + 0.6 * np.sin(2 * np.pi * 880.6 * t + 1)) * \
        (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t)) * sstep(0.5, 3, t) * (1 - sstep(T_PORTAL, T_FLASH, t))
    mix.add(sh * 0.012, 0, rev=1.0)
    # heartbeat in the corridor
    hb = 0.6
    while hb < T_PORTAL:
        mix.add(thump(70, 42, 0.4, 0.09), hb, gain=0.5, rev=0.1)
        mix.add(thump(64, 40, 0.4, 0.08), hb + 0.19, gain=0.32, rev=0.1)
        hb += 0.86
    # torch crackle
    cr = np.zeros(int(T_PORTAL * SR))
    for _ in range(140):
        i = rng.integers(0, len(cr) - 800)
        cr[i:i + 800] += rng.standard_normal(800) * np.exp(-np.arange(800) / 90) * rng.random()
    cr = fft_filter(cr, lo=1500, hi=7000)
    mix.add(cr * 0.08 * sstep(0, 1.5, tarr(T_PORTAL)), 0, pan=0.3, rev=0.2)
    # per-video corridor details
    if v.name == 'bloodcell':
        notes = [587.3, 698.5, 880.0, 1046.5, 880.0, 1174.7, 1396.9]
        for i, (x, side) in enumerate([(px, s) for px in range(8, 29, 4) for s in (-1, 1)]):
            tp = v.pass_times([x])[0] + (0.05 if side > 0 else 0)
            mix.add(bell(notes[(i // 2) % len(notes)] * (1 if side < 0 else 1.5), 1.2, 0.35, rng),
                    tp, gain=0.06, pan=side * 0.7, rev=0.6)
    else:
        for i, (px, off) in enumerate([(6.8, -1), (11.0, 1), (15.2, -1), (19.4, 1)]):
            tp = v.pass_times([px])[0]
            tt = tarr(0.9)
            whir = stft_bandpass(rng.standard_normal(len(tt)), lambda q: 600 + 1500 * q, q=4) * \
                np.sin(np.pi * tt / 0.9) ** 2
            mix.add(whir * 0.25, tp - 0.3, pan=off * 0.8, rev=0.5)
            mix.add(bell(1318.5 if off < 0 else 1567.9, 0.8, 0.2, rng, (1, 2, 3)), tp, gain=0.05, pan=off * 0.8,
                    rev=0.6)
        # forge roar + anvil clangs
        tt = tarr(5.0)
        roar = fft_filter(rng.standard_normal(len(tt)), lo=60, hi=900) * \
            (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 1.7 * tt))) * sstep(0, 2.5, tt) * (1 - sstep(4.0, 5.0, tt))
        mix.add(roar * 0.25, 4.0, rev=0.3)
        for tb in (5.55, 6.15, 6.75, 7.35):
            mix.add(bell(620, 2.0, 0.6, rng, (1, 2.32, 4.25, 6.63, 9.38)), tb, gain=0.18, rev=0.7)
            mix.add(noise_burst(rng, 0.2, 0.02, lo=2000), tb, gain=0.15, rev=0.4)
            mix.add(thump(120, 60, 0.4, 0.07), tb, gain=0.3, rev=0.3)
    # portal whoosh
    tt = tarr(T_VORTEX - T_PORTAL + 0.6)
    wh = stft_bandpass(rng.standard_normal(len(tt)), lambda q: 150 * (14 ** (q / tt[-1])), q=1.2)
    wh *= sstep(0, 1.0, tt) * (1 - 0.5 * sstep(1.2, tt[-1], tt))
    mix.add(np.stack([wh, np.roll(wh, 300)], -1) * 0.5, T_PORTAL, rev=0.4)
    mix.add(thump(55, 30, 2.0, 0.6), T_PORTAL, gain=0.4, rev=0.4)
    # vortex swirl + riser
    tt = tarr(T_FLASH - T_VORTEX + 0.1)
    sw = stft_bandpass(rng.standard_normal(len(tt)), lambda q: 700 + 500 * math.sin(q * 2 * math.pi * 1.6) + 600 * q,
                       q=2.0)
    pan = np.sin(2 * np.pi * 0.9 * tt)
    swst = np.stack([sw * (1 - pan) / 2, sw * (1 + pan) / 2], -1) * sstep(0, 0.4, tt)[:, None]
    mix.add(swst * 0.55, T_VORTEX, rev=0.4)
    rf = 70 * 2 ** (2.3 * (tt / tt[-1]) ** 1.5)
    rs = 0.6 * np.sign(np.sin(2 * np.pi * np.cumsum(rf) / SR)) + saw(1, np.cumsum(rf) / SR)
    rs = fft_filter(rs, hi=2500) * sstep(0.3, tt[-1], tt) ** 2
    mix.add(rs * 0.12, T_VORTEX, rev=0.3)
    tt = tarr(1.0)
    rev_cym = fft_filter(rng.standard_normal(len(tt)), lo=3000) * (tt / 1.0) ** 3
    mix.add(rev_cym * 0.25, T_FLASH - 1.0, rev=0.2)
    # flash impact
    mix.add(thump(140, 28, 2.5, 0.7), T_FLASH, gain=0.8, rev=0.5)
    mix.add(noise_burst(rng, 1.0, 0.18, hi=3000), T_FLASH, gain=0.6, rev=0.8)
    mix.add(bell(196, 3, 1.0, rng, (1, 2.32, 4.25, 6.63)), T_FLASH, gain=0.15, rev=1.0)
    mix.add(noise_burst(rng, 1.2, 0.35, lo=4000, hi=12000), T_FLASH + 0.05, gain=0.12, rev=1.0)
    # logo sting: gothic organ D minor, timpani
    D = [73.42, 146.83, 220.0, 293.66, 349.23, 440.0]
    o = organ(D, 3.2, rng) * adsr(int(3.2 * SR), 0.03, 1.2)
    mix.add(o * 0.85, T_LOGO, rev=0.9)
    mix.add(organ([36.71, 73.42], 3.2, rng) * adsr(int(3.2 * SR), 0.05, 1.3) * 0.4, T_LOGO, rev=0.7)
    mix.add(thump(90, 55, 2.0, 0.5), T_LOGO, gain=0.7, rev=0.6)
    mix.add(noise_burst(rng, 0.3, 0.03, hi=1500), T_LOGO, gain=0.3, rev=0.6)
    # tagline: Bb major then A (dominant) pad, ticks
    Bb = [58.27, 116.54, 174.61, 233.08, 293.66, 349.23]
    o2 = organ(Bb, 2.8, rng) * adsr(int(2.8 * SR), 0.3, 1.0)
    mix.add(o2 * 0.55, T_TAG, rev=0.9)
    if v.name == 'bloodcell':
        for i in range(7):
            mix.add(bell([587.3, 659.3, 698.5, 784.0, 880.0, 1046.5, 1174.7][i], 1.0, 0.25, rng),
                    T_TAG + 0.8 + i * 0.22, gain=0.09, pan=-0.6 + i * 0.2, rev=0.6)
    else:
        for i in range(3):
            mix.add(thump(110, 60, 0.6, 0.12), T_TAG + 0.4 + i * 0.55, gain=0.4, rev=0.4)
            mix.add(bell(620 * [1, 1.189, 1.498][i], 1.5, 0.5, rng, (1, 2.32, 4.25, 6.63)),
                    T_TAG + 0.4 + i * 0.55, gain=0.08, rev=0.7)
    A = [55.0, 110.0, 164.81, 220.0, 277.18, 329.63]
    o3 = organ(A, 2.6, rng, bend=lambda tt: 2 ** (-np.clip(tt - 0.5, 0, None) / 1.6)) * \
        adsr(int(2.6 * SR), 0.2, 1.6)
    o3 = fft_filter(o3, hi=1800)
    mix.add(o3 * 0.6, T_MELT - 0.2, rev=0.9)
    # melt: dripping plinks + low rumble
    for i in range(16):
        tp = T_MELT + 0.4 + rng.random() * 1.5
        tt = tarr(0.15)
        f = 1400 * (1 - 0.55 * tt / 0.15) * (0.7 + 0.6 * rng.random())
        pl = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.03)
        mix.add(pl, tp, gain=0.08, pan=rng.random() * 1.6 - 0.8, rev=0.7)
    tt = tarr(2.2)
    rum = fft_filter(rng.standard_normal(len(tt)), hi=180) * np.sin(np.pi * tt / 2.2)
    mix.add(rum * 0.5, T_MELT + 0.2, rev=0.3)
    out = mix.render(rng)
    tail = sstep(T_END - 0.8, T_END - 0.05, np.arange(mix.n) / SR)
    out *= (1 - tail)[:, None]
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype('<i2').tobytes())


# ----------------------------------------------------------------------------- main

def render(name, outdir, work):
    v = Video(name)
    os.makedirs(work, exist_ok=True)
    wav = os.path.join(work, name + '.wav')
    soundtrack(v, wav)
    out = os.path.join(outdir, name.capitalize() + '-intro.mp4')
    nf = int(T_END * FPS)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (OW, OH),
           '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
           '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(nf):
        p.stdin.write(v.frame(i / FPS).tobytes())
        if i % 60 == 0:
            print(name, i, '/', nf, flush=True)
    p.stdin.close()
    p.wait()
    print('wrote', out)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('videos', nargs='+', choices=list(CFG))
    ap.add_argument('--out', default=os.path.expanduser('~/Videos'))
    ap.add_argument('--work', default=os.path.join(tempfile.gettempdir(), 'intro-video'))
    ap.add_argument('--stills', default=None, help='comma-separated times: write PNG stills only')
    a = ap.parse_args()
    for name in a.videos:
        if a.stills:
            v = Video(name)
            os.makedirs(a.work, exist_ok=True)
            for ts in a.stills.split(','):
                Image.fromarray(v.frame(float(ts))).save(os.path.join(a.work, '%s_%05.2f.png' % (name, float(ts))))
        else:
            render(name, a.out, a.work)


if __name__ == '__main__':
    main()
