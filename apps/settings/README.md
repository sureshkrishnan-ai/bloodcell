# Settings

Sections of switches, fields and choices, saved with a toast. A [Bloodcell](../../README.md) app, written in Blood with `cell.Ui`: the same code runs as a Linux window,
an Android app and a web page.

A settings app with seven sections, a search that finds any setting, live theming (dark or light and an accent colour change the app as you pick them), checks before saving, and Save / Revert with a toast.

| Desktop | Phone width | Web |
|---|---|---|
| ![Settings on the desktop](docs/settings-desktop.webp) | ![Settings at phone width](docs/settings-phone.webp) | ![Settings in the browser](docs/settings-web.png) |

Light by default; it follows the system's light or dark setting (`CELL_SCHEME=light|dark` forces one). Dark:

![Settings in the dark theme](docs/settings-desktop-dark.webp)

## What it does

- Account: name, email, username, about you, with checks (the email must be an address); a new password with a strength meter
- Appearance: dark or light, seven accent colours, text size with a preview, reduce motion, compact lists
- Notifications: push, weekly email, sounds, badges, quiet hours from–to
- Privacy: usage numbers, crash reports, location (never, while using, always), clear history (asked first)
- Language and region: language, region, 24-hour clock, first day of the week
- Keyboard: shortcuts recorded by pressing them
- About
- Search: type a word and the matching settings are listed; a press goes to them
- A bar shows unsaved changes, with Revert and Save; saved settings are kept in a file

## Keys (desktop)

| Keys | |
|---|---|
| Ctrl S | save |
| Ctrl Z | revert |
| Ctrl 1 … Ctrl 7 | go to a section |
| Esc | close a dialog, clear the search |

## Data

`~/.config/bloodcell/settings.json` (or `$XDG_CONFIG_HOME`; `BLOODCELL_DATA=<dir>`: `<dir>/settings/`). The web and Android builds keep settings while the app runs.

## Code

| File | |
|---|---|
| `main.blood` | the sections, checks, search, events and `main` |
| `look.blood` | shared look |

Components: `tap_row` (sections, search results), `search`, `avatar`, `text_box`, `text_area`, `password`, `progress` (strength), `alert`, `segmented`, `chip` (accent colours), `slider`, `switch`, `time_field`, `radio`, `select`, `shortcut_input`, `kbd`, `dialog`, `toast`, `nav_stack` (phone), `Ui.save`.

`Settings` holds two `Prefs`: the saved ones and the current ones. Every control changes `cur`; the theme is made from `cur`, so the app restyles as you pick. A bar shows while `cur` differs from `saved`; Save checks the account (`problems`) and copies `cur` to `saved`, which the view keeps in a file with `Ui.save`.

## Tests

`blood test` in this folder runs:

- the account is checked before it is saved (`main.blood`)
- passwords: strength (`main.blood`)
- search finds settings in every section (`main.blood`)
- changes, save and revert (`main.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.2 MB |
| Start to window | 155 ms |
| Memory (resident) | 235.2 MB |
| Memory (peak) | 235.2 MB |
| CPU while idle | 0.6 % |
| Web (surface.wasm) | 1.7 MB |
| Android APK | 0.4 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh settings linux      # -> apps/settings/.bloodwork/bin/settings
apps/build.sh settings web        # -> apps/settings/.bloodwork/web/site (serve the folder over http)
apps/build.sh settings android    # -> apps/settings/.bloodwork/android/settings.apk (id dev.bloodcell.settings)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Settings` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/settings && blood test`.

## Known gaps

- Automatic theme shows the dark look (no system appearance reading yet)
- The settings are the app's own: other apps do not read them yet

## Licence

MIT, as the rest of Bloodcell.
