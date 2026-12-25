#!/usr/bin/env python3
"""Screenshots of the effects demos for the docs: one still per demo and a strip of frames taken while it moves.
Runs the demos in their own Xvfb (display :141) and drives the pointer with tools/xin.c.

  examples/effects/tools/shots.py <effects binary> <xin binary> <out dir> [light|dark]"""
import os
import subprocess
import sys
import time
from pathlib import Path
from PIL import Image

exe, xin, out = Path(sys.argv[1]).resolve(), sys.argv[2], Path(sys.argv[3])
scheme = sys.argv[4] if len(sys.argv) > 4 else "light"
out.mkdir(parents=True, exist_ok=True)
DISP = ":141"
W, H = 420, 780
tmp = out / "_frames"
tmp.mkdir(exist_ok=True)

# per demo: (slug, steps before the still, steps of the strip: each "cmd" then a frame is taken)
DEMOS = {
    1: ("headline", ["move 140 230", "sleep 500"],
        ["move 40 230", "move 90 230", "move 140 230", "move 200 230", "move 260 230", "move 330 230"]),
    2: ("topup", ["move 70 265", "down", "up", "sleep 150", "move 210 265", "down", "up", "sleep 150", "move 350 330", "down", "up",
                  "sleep 150", "move 210 465", "down", "up", "sleep 150", "move 210 465", "down", "up", "sleep 400",
                  "drag 52 535 390 535 300", "sleep 1700", "move 210 250", "sleep 500"],
        ["sleep 1", "move 120 220", "move 300 230", "move 300 330", "move 120 330", "move 210 280"]),
    3: ("pack", ["drag 135 150 390 152 350", "sleep 1600", "move 100 540", "down", "up", "sleep 1000", "move 260 280", "sleep 500"],
        ["move 120 260", "move 300 260", "move 300 450", "move 120 450", "move 210 350", "move 210 250"]),
    4: ("recorder", ["move 105 202", "down", "up", "sleep 1800", "move 240 210", "sleep 300"],
        ["sleep 120", "sleep 120", "sleep 120", "sleep 120", "sleep 120", "sleep 120"]),
    5: ("grid", ["move 200 300", "sleep 150", "down", "up", "sleep 250"],
        ["move 120 250", "move 300 250", "move 300 500", "move 120 500", "down\nup", "sleep 200"]),
    6: ("focus", ["move 210 433", "down", "up", "sleep 2300"],
        ["sleep 160", "sleep 160", "sleep 160", "sleep 160", "sleep 160", "sleep 160"]),
}


def drive(cmds):
    subprocess.run([xin], input="\n".join(cmds) + "\n", text=True, env=dict(os.environ, DISPLAY=DISP))


xvfb = subprocess.Popen(["Xvfb", DISP, "-screen", "0", f"{W}x{H}x24"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.0)
try:
    for demo, (slug, before, strip) in DEMOS.items():
        env = dict(os.environ, DISPLAY=DISP, CELL_EFFECT=str(demo), CELL_SCHEME=scheme)
        env.pop("WAYLAND_DISPLAY", None)
        app = subprocess.Popen([str(exe)], cwd=exe.parent, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(3.5)
        frames = []
        for k, cmd in enumerate(strip):
            drive([cmd, "sleep 70", f"shot {tmp}/{slug}-{k}.png"])
            frames.append(tmp / f"{slug}-{k}.png")
        drive(before)
        suffix = "" if scheme == "light" else "-dark"
        drive([f"shot {out}/{slug}{suffix}.png"])
        app.terminate()
        try:
            app.wait(5)
        except subprocess.TimeoutExpired:
            app.kill()
        ims = [Image.open(f).convert("RGB").resize((W // 2, H // 2), Image.LANCZOS) for f in frames]
        s = Image.new("RGB", (len(ims) * (W // 2) + (len(ims) - 1) * 6, H // 2), (200, 200, 205))
        for i, im in enumerate(ims):
            s.paste(im, (i * (W // 2 + 6), 0))
        s.save(out / f"{slug}{suffix}-strip.png")
        print(slug, flush=True)
finally:
    xvfb.terminate()
