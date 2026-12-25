# Gauges

A system monitor: CPU, memory, disks, network, processes. [Source: apps/gauges/]({{repo}}/tree/main/apps/gauges)

Live numbers and charts of the machine it runs on, read from Linux's `/proc` and `/sys` once a second. Where there is no `/proc` to read (the web, Android's sandbox) it says the numbers are not available.

<figure class="shot"><img src="assets/apps/gauges-desktop.png" width="1180" height="800" alt="Gauges on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/gauges-phone.png" width="400" height="820" alt="Gauges at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/gauges-web.png" width="1280" height="800" alt="Gauges in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## What it does

- Overview: CPU, memory, network and process tiles; a minute of CPU and memory on charts; every core's load; the top processes
- Processes: every process with its CPU share, memory, threads and state; sort by any column, filter by name or PID
- Disks: each whole disk's size, read and write speed, and what it read and wrote since boot
- Network: a minute of traffic down and up on a chart, each interface's speed and totals
- The host name, kernel, CPU model and uptime in the header; Live / Paused

### Keys on the desktop

| Keys | |
|---|---|
| Ctrl 1 … Ctrl 4 | Overview, Processes, Disks, Network |
| Space | pause or go on |

## How it is built

**Screens and components.** `Ui.watch` (files read on every tick), `canvas` charts (a minute of CPU, memory and traffic), `grid` of tiles, `progress`, `data_table` (processes, sorted by any column), `tabs` / `segmented`, `search`, `toggle`, `empty_state` (no /proc), `Ui.every`.

**State and events.** `Gauges` holds the last readings and a minute of history. The view asks for the files it needs (`ui.watch(key, path)`); the desktop host reads them every second and sends `Event { kind: "file" }` when one changed; `take` turns texts into numbers and rates (differences between two readings).

**Data.** Nothing is saved. Gauges only reads `/proc/stat`, `/proc/meminfo`, `/proc/net/dev`, `/proc/diskstats`, `/proc/loadavg`, `/proc/uptime`, `/proc/cpuinfo`, `/proc/*/stat` and `/sys/block/*/size`.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/gauges/main.blood) | the screens, the readings turned into rates and history, `main` |
| [`probe.blood`]({{repo}}/tree/main/apps/gauges/probe.blood) | parsing the /proc and /sys texts, with tests on sample texts |
| [`look.blood`]({{repo}}/tree/main/apps/gauges/look.blood) | shared look and numbers |

## Code

### `take` (main.blood)

Readings become numbers: CPU shares from two /proc/stat readings, per-process CPU from their tick counts, network rates from byte counts.

```blood
/// A new reading of a file (Event.file).
pub fn take(mut s: Gauges, key: str, text: str) {
    s.have = true
    if key == "stat" {
        let now = parse_cpu(text)
        if s.cpu_prev.len() == now.len() && now.len() > 0 {
            s.cpu_hist = pushed(s.cpu_hist, busy_pct(s.cpu_prev[0], now[0]), HIST)
            let cs = Vec.new<f64>()
            for i in 1..now.len() { cs.push(busy_pct(s.cpu_prev[i], now[i])) }
            s.cores = cs
            s.dt_ticks = (now[0].total - s.cpu_prev[0].total) / (if now.len() > 1 { (now.len() - 1).to_f64() } else { 1.0 })
        }
        s.cpu_prev = now
    } else if key == "mem" {
        s.mem = parse_mem(text)
        s.mem_hist = pushed(s.mem_hist, if s.mem.total > 0.0 { (s.mem.total - s.mem.avail) / s.mem.total * 100.0 } else { 0.0 }, HIST)
    } else if key == "net" {
        let now = parse_net(text)
        let rx = 0.0
        let tx = 0.0
        for i in 0..now.len() {
            for o in s.nets {
                if o.name == now[i].name {
                    now[i].rx_rate = if now[i].rx >= o.rx { now[i].rx - o.rx } else { 0.0 }
                    now[i].tx_rate = if now[i].tx >= o.tx { now[i].tx - o.tx } else { 0.0 }
                }
            }
            rx = rx + now[i].rx_rate
            tx = tx + now[i].tx_rate
        }
        if s.nets.len() > 0 { s.rx_hist = pushed(s.rx_hist, rx, HIST); s.tx_hist = pushed(s.tx_hist, tx, HIST) }
        s.nets = now
    } else if key == "disk" {
        let now = parse_diskstats(text)
        for i in 0..now.len() {
            for o in s.disks {
                if o.name == now[i].name { now[i].rd_rate = now[i].rd - o.rd; now[i].wr_rate = now[i].wr - o.wr }
            }
        }
        s.disks = now
    } else if key == "procs" {
        let old = s.procs.clone()
        let now = Vec.new<Proc>()
        for r in cell.watch_records(text) {
            let (name, line) = r.clone()
            let pid = int(name, -1)
            if pid <= 0 { continue }
            let p = parse_proc(pid, line, PAGE)
            for o in old {
                if o.pid == pid {
                    // the share of one core: CPU ticks used over the ticks a core had in the last reading
                    let per_core = if s.dt_ticks > 0.0 { s.dt_ticks } else { TICKS_PER_SEC }
                    p.cpu = clamp((p.ticks - o.ticks) / per_core * 100.0, 0.0, 6400.0)
                    break
                }
            }
            now.push(p)
        }
        s.procs = now
    } else if key == "load" {
        let f = fields(text)
        s.load = if f.len() >= 3 { "${f[0]} ${f[1]} ${f[2]}" } else { "" }
    } else if key == "up" {
        let f = fields(text)
        s.uptime = if f.len() > 0 { numf(f[0], 0.0) } else { 0.0 }
    } else if key == "cpuinfo" { s.model = cpu_model(text) }
    else if key == "host" { s.host = text.trim().clone() }
    else if key == "kernel" { s.kernel = text.trim().clone() }
    else if key == "sizes" { s.sizes = text.clone() }
}
```

### `parse_proc` (probe.blood)

A process's /proc/PID/stat line: the name sits in brackets and may hold spaces and brackets itself, so the fields after the last `)` are counted.

```blood
/// A process's /proc/PID/stat line ("1234 (my app) S 1 ..."): the name may hold spaces and brackets.
pub fn parse_proc(pid: i64, line: str, page: f64) -> Proc {
    let open = line.find("(") ?? 0
    let close = line.rfind(")") ?? 0
    if close <= open { return Proc { pid } }
    let name = line[open + 1..close].clone()
    let f = fields(line[close + 1..line.len()].clone())
    // after the name: state(0) ppid(1) ... utime(11) stime(12) ... num_threads(17) ... rss(21)
    if f.len() < 22 { return Proc { pid, name } }
    Proc { pid, name, state: f[0].clone(), ticks: numf(f[11], 0.0) + numf(f[12], 0.0), threads: int(f[17], 0), mem: numf(f[21], 0.0) * page }
}
```

### `busy_pct` (probe.blood)

The CPU's busy share between two readings: all time minus idle and I/O wait, over all time.

```blood
/// The busy share (percent) between two readings.
pub fn busy_pct(a: CpuTimes, b: CpuTimes) -> f64 {
    let dt = b.total - a.total
    if dt <= 0.0 { return 0.0 }
    clamp((dt - (b.idle - a.idle)) / dt * 100.0, 0.0, 100.0)
}
```

## Tests

`blood test` in `apps/gauges`:

- readings become numbers and rates (`main.blood`)
- processes sort by any column and filter (`main.blood`)
- cpu lines read and give a busy share (`probe.blood`)
- meminfo and net/dev (`probe.blood`)
- disks and processes (`probe.blood`)

## Performance

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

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
renderer). See [Performance numbers](perf.html) for how they are taken.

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
