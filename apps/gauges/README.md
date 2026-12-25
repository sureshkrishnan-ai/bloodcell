# Gauges

A system monitor: CPU, memory, disks, network, processes. A [Bloodcell](../../README.md) app, written in Blood with `cell.Ui`: the same code runs as a Linux window,
an Android app and a web page.

Live numbers and charts of the machine it runs on, read from Linux's `/proc` and `/sys` once a second. Where there is no `/proc` to read (the web, Android's sandbox) it says the numbers are not available.

| Desktop | Phone width | Web |
|---|---|---|
| ![Gauges on the desktop](docs/gauges-desktop.png) | ![Gauges at phone width](docs/gauges-phone.png) | ![Gauges in the browser](docs/gauges-web.png) |

Light by default; it follows the system's light or dark setting (`CELL_SCHEME=light|dark` forces one). Dark:

![Gauges in the dark theme](docs/gauges-desktop-dark.png)

## What it does

- Overview: CPU, memory, network and process tiles; a minute of CPU and memory on charts; every core's load; the top processes
- Processes: every process with its CPU share, memory, threads and state; sort by any column, filter by name or PID
- Disks: each whole disk's size, read and write speed, and what it read and wrote since boot
- Network: a minute of traffic down and up on a chart, each interface's speed and totals
- The host name, kernel, CPU model and uptime in the header; Live / Paused

## Keys (desktop)

| Keys | |
|---|---|
| Ctrl 1 … Ctrl 4 | Overview, Processes, Disks, Network |
| Space | pause or go on |

## Data

Nothing is saved. Gauges only reads `/proc/stat`, `/proc/meminfo`, `/proc/net/dev`, `/proc/diskstats`, `/proc/loadavg`, `/proc/uptime`, `/proc/cpuinfo`, `/proc/*/stat` and `/sys/block/*/size`.

## Code

| File | |
|---|---|
| `main.blood` | the screens, the readings turned into rates and history, `main` |
| `probe.blood` | parsing the /proc and /sys texts, with tests on sample texts |
| `look.blood` | shared look and numbers |

Components: `Ui.watch` (files read on every tick), `canvas` charts (a minute of CPU, memory and traffic), `grid` of tiles, `progress`, `data_table` (processes, sorted by any column), `tabs` / `segmented`, `search`, `toggle`, `empty_state` (no /proc), `Ui.every`.

`Gauges` holds the last readings and a minute of history. The view asks for the files it needs (`ui.watch(key, path)`); the desktop host reads them every second and sends `Event { kind: "file" }` when one changed; `take` turns texts into numbers and rates (differences between two readings).

## Tests

`blood test` in this folder runs:

- readings become numbers and rates (`main.blood`)
- processes sort by any column and filter (`main.blood`)
- cpu lines read and give a busy share (`probe.blood`)
- meminfo and net/dev (`probe.blood`)
- disks and processes (`probe.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.2 MB |
| Start to window | 186 ms |
| Memory (resident) | 245.8 MB |
| Memory (peak) | 245.8 MB |
| CPU while idle | 6.0 % |
| Web (surface.wasm) | 1.7 MB |
| Android APK | 0.4 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh gauges linux      # -> apps/gauges/.bloodwork/bin/gauges
apps/build.sh gauges web        # -> apps/gauges/.bloodwork/web/site (serve the folder over http)
apps/build.sh gauges android    # -> apps/gauges/.bloodwork/android/gauges.apk (id dev.bloodcell.gauges)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Gauges` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/gauges && blood test`.

## Known gaps

- Read-only: no ending or renicing processes yet
- Disk sizes, not how full their file systems are (that needs statvfs, which Blood's file service does not offer yet)
- Linux only; other systems show “not available”

## Licence

MIT, as the rest of Bloodcell.
