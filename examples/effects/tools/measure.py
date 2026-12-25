#!/usr/bin/env python3
"""Runs each effects demo in Xvfb, drives the pointer (XTest, tools/xin.c), takes screenshots and a strip of frames,
and measures CPU: while idle (nothing moves: should be ~0) and while animating (the pointer moving over it).

  examples/effects/tools/measure.py <effects binary> <xin binary> <out dir>

The time per frame is the process's CPU time while animating divided by the frames it drew; the frames are
counted from the loop's own log (CELL_FX_FRAMES=1 makes the demos print one line per frame to stderr)."""
import os
import subprocess
import sys
import time
from pathlib import Path

exe, xin, out = Path(sys.argv[1]).resolve(), sys.argv[2], Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
DISP = ":141"
W, H = 420, 780


def cpu(pid):
    f = open(f"/proc/{pid}/stat").read().rsplit(")", 1)[1].split()
    return (int(f[11]) + int(f[12])) / os.sysconf("SC_CLK_TCK")


def drive(cmds):
    subprocess.run([xin], input="\n".join(cmds) + "\n", text=True, env=dict(os.environ, DISPLAY=DISP))


# per demo: a pointer script while animating (window at 0,0)
SCRIPTS = {
    1: [f"move {x} {y}" if i % 2 == 0 else "sleep 16" for i, (x, y) in enumerate((60 + (k * 7) % 300, 150 + (k * 3) % 120) for k in range(240))],
    2: ["move 210 300", "sleep 50"] + [f"move {200 + (k % 40)} {300 + (k % 7)}\nsleep 16" for k in range(120)],
    3: ["drag 140 145 380 150 400"] + ["sleep 16"] * 60,
    4: [f"move {60 + (k * 5) % 300} {200 + (k * 3) % 80}\nsleep 16" for k in range(180)],
    5: [f"move {50 + (k * 9) % 320} {150 + (k * 5) % 400}\nsleep 16" for k in range(180)],
    6: [f"move {210 + int(150 * __import__('math').cos(k / 20))} {200 + int(150 * __import__('math').sin(k / 20))}\nsleep 16" for k in range(180)],
}
SHOTS = {  # what to do before the still screenshot
    1: ["move 150 190", "sleep 600"],
    2: ["move 120 420", "down", "up", "sleep 100", "move 210 420", "down", "up", "sleep 100", "move 300 470", "down", "up", "sleep 600"],
    3: ["drag 140 145 390 150 300", "sleep 1600", "move 120 520", "down", "up", "sleep 900", "move 210 330", "sleep 500"],
    4: ["move 110 200", "down", "up", "sleep 1600", "move 200 230", "sleep 300"],
    5: ["move 210 380", "sleep 120", "down", "up", "sleep 280"],
    6: ["move 150 440", "down", "up", "sleep 2500"],
}

xvfb = subprocess.Popen(["Xvfb", DISP, "-screen", "0", f"{W}x{H}x24"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.0)
rows = []
try:
    for demo in range(1, 7):
        env = dict(os.environ, DISPLAY=DISP, CELL_EFFECT=str(demo), CELL_FX_FRAMES="1")
        env.pop("WAYLAND_DISPLAY", None)
        log = open(out / f"demo{demo}.log", "w")
        app = subprocess.Popen([str(exe)], cwd=exe.parent, env=env, stdout=subprocess.DEVNULL, stderr=log)
        time.sleep(3.0)
        drive(["move 5 775", "sleep 1500"])
        c0, t0 = cpu(app.pid), time.time()
        time.sleep(4.0)
        idle = (cpu(app.pid) - c0) / (time.time() - t0) * 100
        # animating: count frames from the log
        n0 = sum(1 for l in open(out / f"demo{demo}.log") if l.startswith("frame"))
        c0, t0 = cpu(app.pid), time.time()
        drive(SCRIPTS[demo])
        dt = time.time() - t0
        used = cpu(app.pid) - c0
        n1 = sum(1 for l in open(out / f"demo{demo}.log") if l.startswith("frame"))
        frames = max(n1 - n0, 1)
        drive(["move 5 775", "sleep 1200"])
        # stills and a strip
        drive(SHOTS[demo])
        drive([f"shot {out}/demo{demo}.png"])
        strip = []
        drive(["move 5 775", "sleep 800"])
        for k, cmd in enumerate(SHOTS[demo][:3] + ["sleep 1"]):
            drive([cmd, "sleep 90", f"shot {out}/demo{demo}-f{k}.png"])
            strip.append(f"{out}/demo{demo}-f{k}.png")
        app.terminate()
        try:
            app.wait(5)
        except subprocess.TimeoutExpired:
            app.kill()
        rows.append((demo, idle, used / dt * 100, frames / dt, used / frames * 1000))
        print(f"demo {demo}: idle {idle:.1f}% cpu, animating {used / dt * 100:.0f}% cpu, {frames / dt:.0f} frames/s, {used / frames * 1000:.1f} ms CPU/frame", flush=True)
finally:
    xvfb.terminate()
print("| Demo | Idle CPU | CPU while animating | Frames/s | CPU per frame |")
print("|---|---|---|---|---|")
for d, idle, anim, fps, per in rows:
    print(f"| {d} | {idle:.1f}% | {anim:.0f}% | {fps:.0f} | {per:.1f} ms |")
