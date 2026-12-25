# Weather

Today, the hours and the week for the places you keep. A [Bloodcell](../../README.md) app, written in Blood with `cell.Ui`: the same code runs as a Linux window,
an Android app and a web page.

The weather now, the next 24 hours (a chart and a strip), the next 10 days and the details for each place you keep.

**The forecasts are simulated.** Bloodcell apps do not fetch from the network yet (a request would block the screen until it answers; background requests are on the roadmap), so `sky.blood` makes forecasts from each city's climate and smooth noise: believable, the same for the same place and day, and not real.

| Desktop | Phone width | Web |
|---|---|---|
| ![Weather on the desktop](docs/weather-desktop.webp) | ![Weather at phone width](docs/weather-phone.webp) | ![Weather in the browser](docs/weather-web.png) |

Light by default; it follows the system's light or dark setting (`CELL_SCHEME=light|dark` forces one). Dark:

![Weather in the dark theme](docs/weather-desktop-dark.webp)

## What it does

- Your places with their sky and temperature now, today's high and low
- Now: the sky, the temperature, feels-like, high and low (night or day colours)
- The next 24 hours: temperature line with the chance of rain as bars, and an hour-by-hour strip
- The next 10 days: sky, chance of rain, and the low–high range on the week's scale
- Details: wind, humidity, chance of rain, sunrise and sunset (worked out from the latitude and the day)
- Add places from 40 cities; remove them; °C or °F; kept in a file

## Keys (desktop)

| Keys | |
|---|---|
| Alt ↑ / Alt ↓ | the place before / after |
| Ctrl N | add a place |
| Ctrl U | °C / °F |
| Esc | close Add a place |

## Data

`~/.local/share/bloodcell/weather/places.txt` (`BLOODCELL_DATA=<dir>`: `<dir>/weather/`). The web and Android builds keep places while the app runs.

## Code

| File | |
|---|---|
| `main.blood` | the screens, events and `main` |
| `sky.blood` | the simulated forecasts (climates, noise, sun times), with tests |
| `look.blood` | shared look, dates, numbers and chart drawing |

Components: `tap_row` places, `segmented` (°C / °F), `canvas` (the 24-hour chart and the week's range bars), a horizontal `scroll` of hour cards, `grid` of detail tiles, `icon` (sun, moon, cloud, rain, storm, snow: new built-in icons), `search`, `toast`, `nav_stack` (phone), `Ui.save`.

`Weather` holds the kept places, the selected one, today and the hour (from the clock), °C or °F. Forecasts are functions (`hour_at`, `day_at`) of the place, the day and the hour, so nothing is stored but the places.

## Tests

`blood test` in this folder runs:

- places are added, kept and removed (`main.blood`)
- the same place and day give the same weather; seasons turn (`sky.blood`)
- afternoons are warmer than nights, mostly (`sky.blood`)
- sun times, temperatures and math (`sky.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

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
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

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

## Licence

MIT, as the rest of Bloodcell.
