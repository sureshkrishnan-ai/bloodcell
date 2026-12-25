#!/usr/bin/env python3
"""Bloodcell performance numbers, measured the same way every time (the numbers nsh.dev's performance report
gives: size, startup, memory, idle CPU, and the time one tap takes).

  tools/perf/perf.py linux   <binary> [--cwd DIR] [--title TEXT]   a desktop app (runs it in Xvfb)
  tools/perf/perf.py android <apk> <package id> [--taps X,Y ...]   an app on the connected phone

Linux: binary size; time from start to its window on screen; resident memory (now and peak) after 3 s; CPU used
while idle for 5 s. Android: APK size; cold start (`am start -W`, TotalTime); memory (dumpsys meminfo, total PSS);
per tap: the Blood step and the Android view update (MainActivity logs both). Prints a Markdown table."""
from __future__ import annotations

import argparse
import os
import re
import statistics
import subprocess
import time
from pathlib import Path


def mb(n: float) -> str:
    return f"{n / 1e6:.1f} MB"


def linux(args) -> list[tuple[str, str]]:
    exe = Path(args.binary).resolve()
    rows = [("Program size", mb(exe.stat().st_size))]
    disp = ":77"
    xvfb = subprocess.Popen(["Xvfb", disp, "-screen", "0", "1600x1200x24"], stdout=subprocess.DEVNULL,
                            stderr=subprocess.DEVNULL)
    time.sleep(1.0)
    env = dict(os.environ, DISPLAY=disp)
    env.pop("WAYLAND_DISPLAY", None)
    try:
        t0 = time.perf_counter()
        app = subprocess.Popen([str(exe)], cwd=args.cwd or exe.parent, env=env, stdout=subprocess.DEVNULL,
                               stderr=subprocess.DEVNULL)
        seen = None
        while time.perf_counter() - t0 < 60:
            tree = subprocess.run(["xwininfo", "-root", "-tree"], env=env, capture_output=True, text=True).stdout
            if (args.title and args.title in tree) or (not args.title and re.search(r'"[^"]+": \(', tree)):
                seen = time.perf_counter() - t0
                break
            time.sleep(0.02)
        rows.append(("Start to window", f"{seen * 1000:.0f} ms" if seen else "no window in 60 s"))
        time.sleep(3.0)
        status = Path(f"/proc/{app.pid}/status").read_text()
        rss = int(re.search(r"VmRSS:\s+(\d+)", status).group(1)) * 1024
        hwm = int(re.search(r"VmHWM:\s+(\d+)", status).group(1)) * 1024
        rows += [("Memory (resident)", mb(rss)), ("Memory (peak)", mb(hwm))]

        def cpu() -> float:
            f = Path(f"/proc/{app.pid}/stat").read_text().rsplit(")", 1)[1].split()
            return (int(f[11]) + int(f[12])) / os.sysconf("SC_CLK_TCK")
        c0 = cpu()
        time.sleep(5.0)
        rows.append(("CPU while idle", f"{(cpu() - c0) / 5.0 * 100:.1f} %"))
        app.terminate()
        app.wait(5)
    finally:
        xvfb.terminate()
    return rows


def adb(*a, **kw) -> str:
    return subprocess.run(["adb", *a], capture_output=True, text=True, **kw).stdout


def android(args) -> list[tuple[str, str]]:
    rows = [("APK size", mb(Path(args.apk).stat().st_size))]
    power = adb("shell", "dumpsys", "power")
    if "mWakefulness=Awake" not in power:
        raise SystemExit("the phone's screen is off or locked: unlock it and run again")
    adb("shell", "am", "force-stop", args.package)
    time.sleep(1)
    out = adb("shell", "am", "start", "-W", "-n", f"{args.package}/dev.bloodcell.MainActivity")
    m = re.search(r"TotalTime:\s+(\d+)", out)
    rows.append(("Cold start (am start -W)", f"{m.group(1)} ms" if m else "?"))
    time.sleep(2)
    mem = adb("shell", "dumpsys", "meminfo", args.package)
    m = re.search(r"TOTAL PSS:\s+(\d+)", mem) or re.search(r"TOTAL\s+(\d+)", mem)
    rows.append(("Memory (total PSS)", f"{int(m.group(1)) / 1024:.1f} MB" if m else "?"))
    if args.taps:
        adb("logcat", "-c")
        for xy in args.taps:
            x, y = xy.split(",")
            for _ in range(5):
                adb("shell", "input", "tap", x, y)
                time.sleep(0.4)
        log = adb("logcat", "-d", "-s", "cell:I")
        blood = [int(a) for a in re.findall(r"blood (\d+) us", log)]
        mount = [int(a) for a in re.findall(r"mount (\d+) us", log)]
        if blood:
            rows.append(("Tap: Blood step (median)", f"{statistics.median(blood) / 1000:.2f} ms"))
            rows.append(("Tap: view update (median)", f"{statistics.median(mount) / 1000:.2f} ms"))
            rows.append(("Taps measured", str(len(blood))))
    return rows


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    lp = sub.add_parser("linux")
    lp.add_argument("binary")
    lp.add_argument("--cwd")
    lp.add_argument("--title")
    ap_ = sub.add_parser("android")
    ap_.add_argument("apk")
    ap_.add_argument("package")
    ap_.add_argument("--taps", nargs="*")
    args = ap.parse_args()
    rows = linux(args) if args.cmd == "linux" else android(args)
    print("| Measure | Value |\n|---|---|")
    for k, v in rows:
        print(f"| {k} | {v} |")


if __name__ == "__main__":
    main()
