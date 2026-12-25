# Weather

Today, the hours and the week for the places you keep. [Source: apps/weather/]({{repo}}/tree/main/apps/weather)

The weather now, the next 24 hours (a chart and a strip), the next 10 days and the details for each place you keep.

**The forecasts are simulated.** Bloodcell apps do not fetch from the network yet (a request would block the screen until it answers; background requests are on the roadmap), so `sky.blood` makes forecasts from each city's climate and smooth noise: believable, the same for the same place and day, and not real.

<figure class="shot"><img src="assets/apps/weather-desktop.webp" width="1180" height="800" alt="Weather on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/weather-phone.webp" width="400" height="820" alt="Weather at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/weather-web.png" width="1280" height="800" alt="Weather in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## What it does

- Your places with their sky and temperature now, today's high and low
- Now: the sky, the temperature, feels-like, high and low (night or day colours)
- The next 24 hours: temperature line with the chance of rain as bars, and an hour-by-hour strip
- The next 10 days: sky, chance of rain, and the low–high range on the week's scale
- Details: wind, humidity, chance of rain, sunrise and sunset (worked out from the latitude and the day)
- Add places from 40 cities; remove them; °C or °F; kept in a file

### Keys on the desktop

| Keys | |
|---|---|
| Alt ↑ / Alt ↓ | the place before / after |
| Ctrl N | add a place |
| Ctrl U | °C / °F |
| Esc | close Add a place |

## How it is built

**Screens and components.** `tap_row` places, `segmented` (°C / °F), `canvas` (the 24-hour chart and the week's range bars), a horizontal `scroll` of hour cards, `grid` of detail tiles, `icon` (sun, moon, cloud, rain, storm, snow: new built-in icons), `search`, `toast`, `nav_stack` (phone), `Ui.save`.

**State and events.** `Weather` holds the kept places, the selected one, today and the hour (from the clock), °C or °F. Forecasts are functions (`hour_at`, `day_at`) of the place, the day and the hour, so nothing is stored but the places.

**Data.** `~/.local/share/bloodcell/weather/places.txt` (`BLOODCELL_DATA=<dir>`: `<dir>/weather/`). The web and Android builds keep places while the app runs.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/weather/main.blood) | the screens, events and `main` |
| [`sky.blood`]({{repo}}/tree/main/apps/weather/sky.blood) | the simulated forecasts (climates, noise, sun times), with tests |
| [`look.blood`]({{repo}}/tree/main/apps/weather/look.blood) | shared look, dates, numbers and chart drawing |

## Code

### `hour_at` (sky.blood)

The simulated forecast for one hour: the season from the latitude and the day of the year, fronts as smooth noise over days, a warm afternoon and cold night, clouds into rain or snow.

```blood
/// The weather at hour `h` of `day` at `p`.
pub fn hour_at(p: Place, day: i64, h: i64) -> Hour {
    let doy = day_of_year(day).to_f64()
    // the warmest day: late July in the north, late January in the south
    let peak = if p.lat >= 0.0 { 200.0 } else { 20.0 }
    let season = (2.0 * 3.141592653589793 * (doy - peak) / 365.25)
    let base = p.mean + p.swing * cos(season)
    let k = day * 24 + h
    let front = smooth(p.name, 1, k, 30)          // fronts come and go over a day or two
    let cloud = clamp(front * 0.8 + smooth(p.name, 2, k, 5) * 0.35 + p.wet * 0.25 - 0.2, 0.0, 1.0)
    let daily = -cos(2.0 * 3.141592653589793 * (h.to_f64() - 3.0) / 24.0)   // coldest about 3:00, warmest 15:00
    let temp = base + (front - 0.5) * 7.0 + daily * (4.5 - cloud * 2.5)
    let wet_now = cloud * (0.5 + p.wet)
    let rain = clamp((wet_now - 0.45) * 160.0, 0.0, 100.0).to_i64()
    let sky = if rain >= 55 && temp <= 1.0 { 5 } else if rain >= 75 && temp > 18.0 { 4 } else if rain >= 55 { 3 }
        else if cloud > 0.72 { 2 } else if cloud > 0.4 { 1 } else if cloud < 0.12 && p.wet > 0.55 && (h < 8 || h > 21) { 6 } else { 0 }
    let wind = 4.0 + smooth(p.name, 3, k, 9) * 26.0 + (if sky >= 3 { 8.0 } else { 0.0 })
    let humid = clamp(35.0 + cloud * 45.0 + p.wet * 20.0 - daily * 8.0, 10.0, 100.0).to_i64()
    Hour { h, temp, sky, rain, wind, humid }
}
```

### `sun_times` (sky.blood)

Sunrise and sunset from the latitude and the sun's declination on that day.

```blood
/// Sunrise and sunset (minutes of the day, about) from the latitude and the day of the year.
pub fn sun_times(p: Place, day: i64) -> (i64, i64) {
    let doy = day_of_year(day).to_f64()
    let decl = 23.44 * sin(2.0 * 3.141592653589793 * (284.0 + doy) / 365.0)
    let r = 3.141592653589793 / 180.0
    let x = -tan(p.lat * r) * tan(decl * r)
    let ha = if x <= -1.0 { 180.0 } else if x >= 1.0 { 0.0 } else { acos(x) / r }
    let half = (ha / 15.0 * 60.0).to_i64()
    (720 - half, 720 + half)
}
```

### `range_bar` (main.blood)

The week's low–high bars are tiny canvases: each day on the scale of the whole week, coloured by how warm it gets.

```blood
/// A day's low to high on the week's scale, coloured from cool to warm.
fn range_bar(lo: f64, hi: f64, wlo: f64, whi: f64) -> cell.Paint {
    let p = cell.Paint.new(200.0, 8.0)
    let span = if whi - wlo < 1.0 { 1.0 } else { whi - wlo }
    p.fill_rect(0.0, 2.0, 200.0, 4.0, "#2a2a2e")
    let a = ((lo - wlo) / span * 200.0).to_f32()
    let b = ((hi - wlo) / span * 200.0).to_f32()
    p.fill_rect(a, 1.0, if b - a < 4.0 { 4.0 } else { b - a }, 6.0, if hi > 28.0 { "#ff9f0a" } else if hi > 18.0 { "#ffd60a" } else if hi > 8.0 { "#30d158" } else { "#5ac8fa" })
    p
}
```

## Tests

`blood test` in `apps/weather`:

- places are added, kept and removed (`main.blood`)
- the same place and day give the same weather; seasons turn (`sky.blood`)
- afternoons are warmer than nights, mostly (`sky.blood`)
- sun times, temperatures and math (`sky.blood`)

## Performance

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.1 MB |
| Start to window | 136 ms |
| Memory (resident) | 242.3 MB |
| Memory (peak) | 242.3 MB |
| CPU while idle | 0.8 % |
| Web (surface.wasm) | 1.6 MB |
| Android APK | 0.4 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer). See [Performance numbers](perf.html) for how they are taken.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh weather linux      # -> apps/weather/.bloodwork/bin/weather
apps/build.sh weather web        # -> apps/weather/.bloodwork/web/site (serve the folder over http)
apps/build.sh weather android    # -> apps/weather/.bloodwork/android/weather.apk (id dev.bloodcell.weather)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Weather` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/weather && blood test`.

## Known gaps

- Simulated forecasts (no network yet)
- Times are the device's, not each place's time zone
- The web and Android builds start on 24 December 2026 at 10:00 (no clock for the app there yet)
