#!/usr/bin/env python3
"""Takes the docs site's pictures at 2x device scale (see tools/site/shots-all.sh, which runs every part).

    shots.py apps [app ...]      Linux desktop light + dark, phone width (GPU host, headless at 2x), web (Chromium 2x)
    shots.py components [page]   one picture per component page from examples/docshots (GPU host, headless at 2x)
    shots.py tui                 the terminal controls' forms (tui shots dump -> HTML -> Chromium at 2x)
    shots.py platforms           the Linux and web pictures of the platform pages (gallery, showcase)

Linux pictures: the Blood ui GPU host renders a window off screen with `--headless-render out.png --frames N`;
it draws at device scale 2 (text rasterised at 2x by FreeType, not scaled up). No display is opened.
The runner first plays a fixed input script meant for benchmarks (pointer to the centre, Tab, Space, Right, Down,
the letter a, Ctrl+F): Tab and Space would press the first button, so each program runs as a copy with those key
steps turned into ticks (still_copy; the build itself is not changed).
Web pictures: tools/site/webshot.mjs (Chromium over CDP, deviceScaleFactor 2, real time, cache off).
Every picture is stored by tools/site/hidpi.py (lossless; CSS size in site/assets/hidpi.json).

Programs are taken from BIN_ROOT (default: this checkout), e.g. BIN_ROOT=/path/to/clean/worktree.
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SITE = ROOT / "site"
BIN = Path(os.environ.get("BIN_ROOT", ROOT))
WORK = Path(os.environ.get("SHOTS_TMP", tempfile.mkdtemp(prefix="cellshots-")))
WORK.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(HERE))
import hidpi  # noqa: E402

ENV = {k: v for k, v in os.environ.items() if k not in ("WAYLAND_DISPLAY", "DISPLAY")}
ENV["BLOODCELL_HOSTNAME"] = "demo-host"   # no machine name in pictures

# app: desktop size (CSS px), frames to run before the picture (a clock ticks per frame)
APPS = {
    "ledgerline": ("1280x800", 240), "notes": ("1180x760", 90), "week": ("1280x820", 90),
    "tasks": ("1160x740", 90), "gauges": ("1180x800", 600), "settings": ("1080x760", 90),
    "photos": ("1180x780", 120), "weather": ("1180x800", 90),
}
PHONE = "400x820"
# apps whose picture needs real seconds to pass (charts of samples): the headless runner's ticks are virtual
LIVE = {"gauges"}


def still_copy(binary):
    """A copy of <binary> (beside it, <name>.still) whose headless runner skips its scripted input.

    Blood ui's `--headless-render` runner (pkg/ui/linux/shell_linux.c, headless_next_event) plays Tab, Space,
    Right, Down, the letter a and Ctrl+F before its ticks, for benchmarks: Tab + Space presses the first button,
    which changes what the picture shows. The compiled switch is found by its default case (`step < script_len ?
    tick : quit`: xor edx; cmp script_len; setge; lea; inc) and each case that loads one of those keys is turned
    into a jump to it, so those steps are plain ticks. Only the copy is changed; returns the binary itself when the
    code is not found (then the input plays)."""
    import re
    import struct
    data = bytearray(binary.read_bytes())
    m = re.search(rb"\x31\xd2\x41\x3b\xb4\x24..\x00\x00\x0f\x9d\xc2\x8d\x14\xd2\xff\xc2", bytes(data), re.S)
    if not m:
        print("still: %s: the input script code was not found; pictures include its key presses" % binary.name)
        return binary
    d = m.start()
    keys = {9, 0x20, 0xF703, 0xF701, 0x66}
    patched = 0
    for i in range(d - 0x80, d + 0x80):
        op = bytes(data[i:i + 4])
        if op not in (b"\x66\x0f\x6e\x05", b"\xf3\x0f\x7e\x05"):
            continue
        rel = struct.unpack("<i", data[i + 4:i + 8])[0]
        target = i + 8 + rel                      # file offset = address in these binaries (read-only data too)
        v0, v1 = struct.unpack("<II", data[target:target + 8])
        if (op[0] == 0x66 and v0 in keys) or (op[0] == 0xf3 and v0 == 0 and v1 == 0x61):
            jmp = d - (i + 5)
            data[i:i + 8] = b"\xe9" + struct.pack("<i", jmp) + b"\x90\x90\x90"
            patched += 1
    out = binary.with_name(binary.name + ".still")
    out.write_bytes(bytes(data))
    out.chmod(0o755)
    if patched != 6:
        print("still: %s: %d of 6 scripted keys removed" % (binary.name, patched))
    return out


def render(binary, size, out, frames=90, env=None):
    """One frame of a Bloodcell program, off screen at 2x: <out> (a PNG)."""
    binary = still_copy(binary)
    e = dict(ENV)
    data = WORK / ("data-" + binary.name)
    shutil.rmtree(data, ignore_errors=True)
    data.mkdir(parents=True)
    e.update({"BLOODCELL_SIZE": size, "BLOODCELL_DATA": str(data), "HOME": str(WORK / "home")})
    e.update(env or {})
    (WORK / "home").mkdir(exist_ok=True)
    if os.path.exists(out):
        os.unlink(out)
    r = subprocess.run([str(binary), "--headless-render", str(out), "--frames", str(frames)], cwd=binary.parent,
                       env=e, capture_output=True, text=True, timeout=300)
    if not os.path.exists(out):
        raise RuntimeError("%s: no picture\n%s%s" % (binary, r.stdout[-800:], r.stderr[-800:]))
    return out


def webshot(url, size, out, steps="[]", selector=None):
    w, h = size.split("x")
    e = dict(os.environ)
    e["TMPDIR"] = str(WORK)
    if selector:
        e["WEBSHOT_SELECTOR"] = selector
    subprocess.run(["bun", str(HERE / "webshot.mjs"), url, w, h, str(out), steps], env=e, check=True, timeout=180,
                   stdout=subprocess.DEVNULL)
    return out


class Server:
    """python3 -m http.server on a free port for one folder (stopped by its own PID)."""

    def __init__(self, folder):
        import socket
        s = socket.socket()
        s.bind(("127.0.0.1", 0))
        self.port = s.getsockname()[1]
        s.close()
        self.p = subprocess.Popen([sys.executable, "-m", "http.server", str(self.port), "--bind", "127.0.0.1",
                                   "-d", str(folder)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        import time
        time.sleep(1)

    def url(self, path="index.html"):
        return "http://127.0.0.1:%d/%s" % (self.port, path)

    def stop(self):
        self.p.terminate()
        self.p.wait()


def store(raw, *dests, **kw):
    out = None
    for d in dests:
        out = hidpi.save(raw, d, **kw)
    return out


def apps(names):
    for app in names or APPS:
        size, frames = APPS[app]
        binary = BIN / "apps" / app / ".bloodwork" / "bin" / app
        docs = ROOT / "apps" / app / "docs"
        if app in LIVE:
            print("apps: %s draws live samples taken on a real-time clock; the headless runner's clock is virtual, so"
                  " its Linux pictures are kept (take them on a display)" % app)
        elif binary.exists():
            for scheme, suffix in (("light", ""), ("dark", "-dark")):
                raw = render(binary, size, WORK / ("%s-desktop%s.png" % (app, suffix)), frames, {"CELL_SCHEME": scheme})
                store(raw, SITE / "assets/apps" / ("%s-desktop%s.png" % (app, suffix)), docs / ("%s-desktop%s.png" % (app, suffix)))
            raw = render(binary, PHONE, WORK / ("%s-phone.png" % app), frames, {"CELL_SCHEME": "light", "CELL_FORMFACTOR": "phone"})
            store(raw, SITE / "assets/apps" / ("%s-phone.png" % app), docs / ("%s-phone.png" % app))
        else:
            print("apps: %s not built (%s), Linux pictures kept" % (app, binary))
        web = BIN / "apps" / app / ".bloodwork" / "web" / "site"
        if (web / "index.html").exists():
            srv = Server(web)
            try:
                w, h = size.split("x")
                raw = webshot(srv.url(), "%sx800" % w, WORK / ("%s-web.png" % app))
            finally:
                srv.stop()
            store(raw, SITE / "assets/apps" / ("%s-web.png" % app), docs / ("%s-web.png" % app))
        else:
            print("apps: %s has no web build (%s), web picture kept" % (app, web))


def component_pages():
    src = (ROOT / "examples/docshots/main.blood").read_text()
    line = [l for l in src.splitlines() if l.startswith("const PAGES")][0]
    return line.split('"', 1)[1].rsplit('"', 1)[0].split("\\n")


def components(pages):
    binary = BIN / "examples/docshots/.bloodwork/bin/docshots"
    if not binary.exists():
        print("components: docshots not built (%s)" % binary)
        return
    # its pictures and clip (asset:/...) are read from assets/ beside the program
    if (ROOT / "examples/docshots/assets").is_dir() and not (binary.parent / "assets").exists():
        shutil.copytree(ROOT / "examples/docshots/assets", binary.parent / "assets")
    allp = component_pages()
    # drawn as placeholders by the desktop host (no video decoder or web engine there): the phone pictures stay
    keep = {"c-video", "c-web-view"}
    for page in pages or [p for p in allp if p not in keep]:
        raw = render(binary, "420x820", WORK / ("%s.png" % page), 60, {"CELL_DOCSHOT": page, "CELL_SCHEME": "dark"})
        # below the page bar (‹ n/N name ›), the plain background trimmed off with a margin
        from PIL import Image
        with Image.open(raw) as im:
            w, h = im.size
            bg = im.convert("RGB").getpixel((8, h - 8))
        store(raw, SITE / "assets/shots" / ("%s.png" % page), crop=[0, 46, w / 2, h / 2 - 46], trim_pad=18, bg=bg)


def tui():
    binary = BIN / "tui/.bloodwork/bin/shots"
    if not binary.exists():
        print("tui: shots not built (%s)" % binary)
        return
    dump = WORK / "tui-shots.txt"
    with open(dump, "w") as f:
        subprocess.run([str(binary)], stdout=f, check=True, env=ENV, timeout=120)
    pages = WORK / "tui-html"
    subprocess.run([sys.executable, str(HERE / "tui-shots.py"), str(dump), str(pages)], check=True)
    srv = Server(pages)
    try:
        for page in sorted(pages.glob("*.html")):
            raw = webshot(srv.url(page.name), "1400x900", WORK / ("tui-%s.png" % page.stem), selector="#term")
            store(raw, SITE / "assets/shots/tui" / ("%s.webp" % page.stem))
    finally:
        srv.stop()


def platforms():
    out = SITE / "assets/shots/platforms"
    g = BIN / "examples/gallery/.bloodwork/bin/gallery"
    if g.exists():
        store(render(g, "1100x760", WORK / "linux-gallery.png", 90, {"CELL_SCHEME": "light"}), out / "linux-gallery.webp")
    else:
        print("platforms: gallery not built (%s)" % g)
    s = BIN / "examples/showcase/.bloodwork/bin/showcase"
    if s.exists():
        store(render(s, "420x820", WORK / "linux-showcase.png", 90, {"CELL_SCHEME": "light"}), out / "linux-showcase.webp")
    else:
        print("platforms: showcase not built (%s)" % s)
    play = SITE / "out/play/gallery"
    if (play / "index.html").exists():
        srv = Server(play)
        try:
            store(webshot(srv.url(), "1100x800", WORK / "web-gallery.png", '[{"wait":3000}]'), out / "web-gallery.webp")
        finally:
            srv.stop()
    counter = BIN / "examples/counter/.bloodwork/web/site"
    if (counter / "index.html").exists():
        srv = Server(counter)
        try:
            store(webshot(srv.url(), "600x500", WORK / "web-counter.png"), out / "web-counter.webp")
        finally:
            srv.stop()
    else:
        print("platforms: counter has no web build, web-counter kept")


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    what, rest = argv[0], argv[1:]
    {"apps": apps, "components": components, "tui": lambda r: tui(), "platforms": lambda r: platforms()}[what](rest)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
