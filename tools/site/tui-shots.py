#!/usr/bin/env python3
"""Turns the terminal controls' cell dumps into HTML pages, one per form, for pictures on the docs site.

    (build tui's celltui.shots.main, run it) > shots.txt
    python3 tools/site/tui-shots.py shots.txt <out dir>     -> <out dir>/<name>.html

Each page draws the form cell for cell (symbol, colours, bold / dim / italic / underline / reversed) in a
monospace grid, inside a terminal window frame; a headless browser then takes the picture of `#term`.
"""
import html
import re
import sys
import pathlib

# xterm's 16 colours
PALETTE = ["#000000", "#cd3131", "#0dbc79", "#e5e510", "#2472c8", "#bc3fbc", "#11a8cd", "#e5e5e5",
           "#666666", "#f14c4c", "#23d18b", "#f5f543", "#3b8eea", "#d670d6", "#29b8db", "#ffffff"]
NAMES = ["Black", "Red", "Green", "Yellow", "Blue", "Magenta", "Cyan", "Gray", "DarkGray", "LightRed",
         "LightGreen", "LightYellow", "LightBlue", "LightMagenta", "LightCyan", "White"]


def xterm256(i):
    if i < 16:
        return PALETTE[i]
    if i < 232:
        i -= 16
        steps = [0, 95, 135, 175, 215, 255]
        return "#%02x%02x%02x" % (steps[i // 36], steps[(i // 6) % 6], steps[i % 6])
    v = 8 + (i - 232) * 10
    return "#%02x%02x%02x" % (v, v, v)


def colour(name):
    m = re.fullmatch(r"Rgb\((\d+), (\d+), (\d+)\)", name)
    if m:
        return "#%02x%02x%02x" % tuple(int(x) for x in m.groups())
    m = re.fullmatch(r"Indexed\((\d+)\)", name)
    if m:
        return xterm256(int(m.group(1)))
    if name in NAMES:
        return PALETTE[NAMES.index(name)]
    return None


def page(name, w, h, cells, light):
    dfg, dbg = ("#1f2328", "#ffffff") if light else ("#d4d4d4", "#0f1115")
    rows = []
    for y in range(h):
        spans = []
        for x in range(w):
            sym, fg, bg, add = cells[y * w + x]
            if sym == "":
                continue  # the second half of a wide character
            f = colour(fg) or dfg
            b = colour(bg) or dbg
            if add & 64:
                f, b = b, f
            style = "color:%s;background:%s" % (f, b)
            if add & 1:
                style += ";font-weight:700"
            if add & 2:
                style += ";opacity:.6"
            if add & 4:
                style += ";font-style:italic"
            if add & 8:
                style += ";text-decoration:underline"
            wide = len(sym) == 1 and ord(sym) >= 0x1100 and (x + 1 < w and cells[y * w + x + 1][0] == "")
            cls = ' class="w2"' if wide else ""
            spans.append('<span%s style="%s">%s</span>' % (cls, style, html.escape(sym if sym != " " else " ")))
        rows.append('<div class="r">%s</div>' % "".join(spans))
    frame_bg = "#e9ecea" if light else "#24272b"
    return """<!doctype html><meta charset="utf-8"><title>%s</title>
<style>
body{margin:0;padding:24px;background:#f7f9f8}
#term{display:inline-block;border-radius:10px;overflow:hidden;box-shadow:0 1px 3px #0002,0 0 0 1px #0001}
.bar{height:28px;background:%s;display:flex;align-items:center;gap:7px;padding:0 12px}
.bar i{width:11px;height:11px;border-radius:50%%;background:#ff5f57;display:block}
.bar i:nth-child(2){background:#febc2e}.bar i:nth-child(3){background:#28c840}
.g{background:%s;padding:8px 10px;font:15px/1.25 "DejaVu Sans Mono","Cascadia Mono",Menlo,monospace}
.r{display:flex;height:1.25em;white-space:pre}
.r span{display:inline-block;width:1ch;text-align:center;overflow:visible}
.r span.w2{width:2ch}
</style>
<div id="term"><div class="bar"><i></i><i></i><i></i></div><div class="g">%s</div></div>
""" % (html.escape(name), frame_bg, dbg, "\n".join(rows))


def main():
    src = pathlib.Path(sys.argv[1]).read_text()
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    for part in src.split("=== ")[1:]:
        head, body = part.split("\n", 1)
        name, w, h = head.split()
        w, h = int(w), int(h)
        cells = []
        for line in body.split("\n"):
            if line == "" and len(cells) >= w * h:
                break
            f = line.split("\t")
            if len(f) < 4:
                continue
            cells.append((f[0], f[1], f[2], int(f[3] or 0)))
        cells = cells[:w * h]
        (out / ("%s.html" % name)).write_text(page(name, w, h, cells, name.endswith("light")))
        print(name, w, h, len(cells))


main()
