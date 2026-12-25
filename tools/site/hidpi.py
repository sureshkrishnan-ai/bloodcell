#!/usr/bin/env python3
"""Sharp screenshots for the docs: pictures are taken at 2x device scale and shown at their 1x (CSS) size.

    hidpi.py save <picture.png> <dest> [--trim PAD] [--crop X,Y,W,H] [--scale 2] [--bg auto|#rrggbb]
        stores the picture losslessly at <dest> (PNG or lossless WebP, whichever is smaller; the stem is kept,
        the extension may change) and records its CSS size (pixels / scale) in site/assets/hidpi.json.
        --crop is in CSS pixels; --trim cuts the plain background around the content, keeping PAD CSS px.
    hidpi.py sizes
        writes width/height on every <img> in site/content/*.md (a 2x picture: its CSS size from hidpi.json;
        any other: its pixel size) and points references at the stored extension (site pages, READMEs).

Used by tools/site/shots-*.sh; see tools/site/shots-all.sh.
"""
import io
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "site"
MANIFEST = SITE / "assets" / "hidpi.json"
EXTS = (".png", ".webp")


def load_manifest():
    try:
        return json.loads(MANIFEST.read_text())
    except (OSError, ValueError):
        return {}


def save_manifest(m):
    MANIFEST.write_text(json.dumps(dict(sorted(m.items())), indent=1) + "\n")


def encode_best(im):
    """(bytes, ext): the smaller of optimised PNG and lossless WebP."""
    if im.mode not in ("RGB", "RGBA"):
        im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
    if im.mode == "RGBA" and im.getextrema()[3][0] == 255:
        im = im.convert("RGB")
    a = io.BytesIO()
    im.save(a, "PNG", optimize=True)
    b = io.BytesIO()
    im.save(b, "WEBP", lossless=True, quality=100, method=6)
    return (a.getvalue(), ".png") if len(a.getvalue()) <= len(b.getvalue()) else (b.getvalue(), ".webp")


def trim(im, pad, bg=None):
    rgb = im.convert("RGB")
    if bg is None:
        bg = rgb.getpixel((0, 0))
    diff = ImageChops.difference(rgb, Image.new("RGB", rgb.size, bg)).convert("L").point(lambda v: 255 if v > 6 else 0)
    box = diff.getbbox()
    if not box:
        return im
    l, t, r, b = box
    return im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))


def rel_key(dest):
    """The path the pages use (relative to site/ for the site's assets, else relative to the repo)."""
    dest = dest.resolve()
    try:
        return str(dest.relative_to(SITE.resolve()))
    except ValueError:
        return str(dest.relative_to(ROOT))


def save(src, dest, scale=2.0, crop=None, trim_pad=None, bg=None):
    im = Image.open(src)
    im.load()
    if crop:
        x, y, w, h = (round(v * scale) for v in crop)
        im = im.crop((x, y, x + w, y + h))
    if trim_pad is not None:
        im = trim(im, round(trim_pad * scale), bg)
    # an even pixel size, so the CSS size is whole
    if scale == 2.0 and (im.width % 2 or im.height % 2):
        im = im.crop((0, 0, im.width - im.width % 2, im.height - im.height % 2))
    data, ext = encode_best(im)
    dest = Path(dest)
    stem = dest.with_suffix("")
    for e in EXTS:
        old = stem.with_suffix(e)
        if e != ext and old.exists():
            old.unlink()
    out = stem.with_suffix(ext)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(data)
    m = load_manifest()
    for e in EXTS:
        m.pop(rel_key(stem.with_suffix(e)), None)
    m[rel_key(out)] = [round(im.width / scale), round(im.height / scale)]
    save_manifest(m)
    print("%s %dx%d px (%dx%d css) %d B" % (rel_key(out), im.width, im.height, *m[rel_key(out)], len(data)))
    return out


def resolve(base, ref):
    """The file a reference names, or another extension of it when the picture's format changed."""
    p = (base / ref)
    if p.exists():
        return ref
    stem, ext = ref.rsplit(".", 1) if "." in ref else (ref, "")
    if "." + ext in EXTS:
        for e in EXTS:
            if (base / (stem + e)).exists():
                return stem + e
    return ref


IMG = re.compile(r"<img\b[^>]*>")
SRC = re.compile(r'\bsrc="([^"]+)"')
MDIMG = re.compile(r"(!\[[^\]]*\]\()([^)\s]+)(\))")


def sizes():
    m = load_manifest()
    changed = 0
    for page in sorted((SITE / "content").glob("*.md")):
        text = page.read_text()

        def fix(mt):
            tag = mt.group(0)
            sm = SRC.search(tag)
            if not sm or sm.group(1).startswith(("http", "cell:", "data:")):
                return tag
            ref = resolve(SITE, sm.group(1))
            f = SITE / ref
            if not f.exists() or f.suffix.lower() not in (".png", ".webp", ".jpg", ".gif"):
                return tag
            if ref in m:
                w, h = m[ref]
            else:
                with Image.open(f) as im:
                    w, h = im.size
            tag = tag.replace(sm.group(0), 'src="%s"' % ref)
            tag = re.sub(r'\s(width|height)="[^"]*"', "", tag)
            return tag.replace('src="%s"' % ref, 'src="%s" width="%d" height="%d"' % (ref, w, h), 1)

        new = IMG.sub(fix, text)
        if new != text:
            page.write_text(new)
            changed += 1
    # READMEs: Markdown pictures follow a changed extension
    for readme in [ROOT / "README.md", *sorted(ROOT.glob("apps/*/README.md")), *sorted(ROOT.glob("examples/*/README.md"))]:
        text = readme.read_text()
        new = MDIMG.sub(lambda mt: mt.group(1) + resolve(readme.parent, mt.group(2)) + mt.group(3), text)
        if new != text:
            readme.write_text(new)
            changed += 1
    print("sizes: %d files updated" % changed)


def main(argv):
    if not argv or argv[0] not in ("save", "sizes"):
        print(__doc__)
        return 2
    if argv[0] == "sizes":
        sizes()
        return 0
    src, dest = argv[1], argv[2]
    opts = argv[3:]
    kw = {}
    i = 0
    while i < len(opts):
        k, v = opts[i], opts[i + 1]
        if k == "--crop":
            kw["crop"] = [float(x) for x in v.split(",")]
        elif k == "--trim":
            kw["trim_pad"] = float(v)
        elif k == "--scale":
            kw["scale"] = float(v)
        elif k == "--bg":
            kw["bg"] = None if v == "auto" else tuple(int(v[j:j + 2], 16) for j in (1, 3, 5))
        i += 2
    save(src, dest, **kw)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
