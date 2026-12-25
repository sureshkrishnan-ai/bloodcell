# Performance numbers

Size, start time, memory, idle CPU and the time one tap takes, measured on real apps with `tools/perf/perf.py`.
The numbers are from one run each on 2026-12-24. They move a little from run to run; read them as sizes, not as
exact values. For where the time goes and how to keep an app fast, see the [Performance guide](g-performance.html).

## The machines

| | Android | Linux |
|---|---|---|
| Device | Pixel 3 XL (2018, Snapdragon 845, 4 GB), Android 12 | Xeon E5-1607 (2012, 4 cores, 3 GHz) |
| Drawing | Android views, the phone's GPU | Xvfb, a hidden X screen, with *software* Vulkan: no GPU |
| State | an ordinary phone with other apps installed, not rebooted first | a desktop with other work running |

The Linux numbers are a worst case: every pixel is drawn by the CPU, and software Vulkan keeps large buffers,
which is most of the memory below. On a machine with a GPU both the memory and the CPU per frame are lower.

## Android

| | Counter | Showcase | Gallery (designer form) |
|---|---|---|---|
| APK size | 288 KB | 333 KB | 353 KB |
| Blood code in it (`libcell.so`, arm64, uncompressed) | 469 KB | 533 KB | 614 KB |
| Cold start (`am start -W`, TotalTime) | 167 ms | 205 ms | 228 ms |
| Memory (total PSS, 2 s after start) | 69 MB | 79 MB | 74 MB |
| CPU while idle (10 s) | 0 % | 0 % | about 19 % of one core (see below) |
| Tap: the Blood step (median of 5) | 3.4 ms | 14.1 ms | 11.0 ms |
| Tap: updating the Android views (median of 5) | 5.9 ms | 9.9 ms | 11.6 ms |
| What was tapped | the + button | the toolbar's New | page 3 of the pagination |

- **The Blood step** is the app's `on` and `view`, the tree comparison and the operations for the change. It grows
  with the number of components on the screen: Showcase draws two charts, an accordion, a carousel, markdown and
  more, all on one scrolling screen.
- **Updating the views** is the Java side applying the operations to the Android views.
- **Idle CPU in Gallery** is Android's own render thread: the form has a spinner, and an indeterminate
  `ProgressBar` redraws every frame. Blood does no work while the app is idle. Without the spinner the screen
  costs nothing, as Counter and Showcase show.
- **Memory** includes the Android runtime and graphics buffers that every Android app has, not only Bloodcell.

## Linux

| | Showcase | Gallery (designer form) |
|---|---|---|
| Program size | 2.9 MB | 2.8 MB |
| Shared library | wgpu-native, 9.3 MB, shared by every app | the same |
| Start to window on screen | 161 ms | 170 ms |
| Memory (resident, 3 s after start) | 231 MB | 232 MB |
| CPU while idle (5 s) | 3.0 % | 0.6 % |

Showcase asks for a tick every second (`ui.every(1000)`) and shows a seconds count, so it draws once a second
while idle; Gallery only draws its spinner.

## Web

| | Counter |
|---|---|
| `surface.wasm` | 1.4 MB (504 KB compressed with gzip -9) |
| JavaScript and shaders next to it | about 160 KB (host.js, render.js, window.js, ui.wgsl and the small helpers) |

The WebAssembly file is the whole app: Blood code, the components and the drawing. It is built without SIMD.

## Against the Rust UI toolkit we compared against

The same desktop calculator, a TSX app of about 3,200 lines, compiled once and run unchanged on both: Bloodcell
(QuickJS and the GPU host) and the Rust UI toolkit we compared against. Same window (1086 × 581), same hidden X
screen with software Vulkan, same machine, 2026-12-23.

| | The Rust UI toolkit | Bloodcell |
|---|---|---|
| Program | 236 MB (181 MB stripped) | 2.8 MB (+ 9.3 MB shared wgpu-native) |
| App files | compiled bundle, 221 KB | bundle.js 156 KB + runtime 49 KB |
| Window shown | 0.164 s | 0.093 s |
| Memory | 362 MB | 269 MB |
| Idle CPU | about 0.8 % | about 0.7 % |
| CPU per key press (40 presses) | 299 ms | 84 ms |

The other toolkit animates presses (scale and colour transitions); Bloodcell does not yet, so part of its cost
per press is work Bloodcell skips. Both would be far lower on a real GPU: nearly all of Bloodcell's 84 ms is
layout and drawing in software Vulkan, and the JavaScript side of a key press is about 1 ms.

## Measuring it yourself

Android: connect the phone with USB debugging on, unlock it, install the APK, then give `perf.py` the APK, the
app id and a point to tap (pixels on the phone's screen; take a screenshot with
`adb exec-out screencap -p > s.png` to find one).

```sh
cd Bloodcell
python3 tools/perf/perf.py android examples/counter/.bloodwork/android/apk/bloodcell.apk dev.bloodcell.counter --taps 360,796
python3 tools/perf/perf.py android examples/showcase/.bloodwork/android/apk/bloodcell.apk dev.bloodcell.showcase --taps 232,984
```

It stops the app, starts it cold with `am start -W`, reads memory from `dumpsys meminfo`, taps five times at each
point and reads the times `MainActivity` logs for each tap (`blood … us`, `mount … us`).

Linux: give it a built program; it starts Xvfb itself.

```sh
python3 tools/perf/perf.py linux examples/showcase/.bloodwork/bin/showcase --cwd examples/showcase --title Showcase
```

It measures the program's size, the time until a window with that title appears, resident memory after 3 s and
CPU over 5 s of idle.

Idle CPU on Android (not in `perf.py`): read the app's CPU ticks twice, 10 s apart.

```sh
pid=$(adb shell pidof dev.bloodcell.counter)
adb shell cat /proc/$pid/stat | awk '{print $14 + $15}'     # again after 10 s; the difference / 10 = % of a core
```

The web size is the file itself: `ls -l examples/counter/.bloodwork/web/site/surface.wasm`.

## Per-app numbers

Each app page has its own table (program size, start to window, memory, time per frame): [Ledgerline](app-ledgerline.html#performance), [Notes](app-notes.html#performance), [Week](app-week.html#performance), [Tasks](app-tasks.html#performance), [Gauges](app-gauges.html#performance), [Settings](app-settings.html#performance), [Photos](app-photos.html#performance), [Weather](app-weather.html#performance).
