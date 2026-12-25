# Week

A calendar: day, week and month, with reminders. A [Bloodcell](../../README.md) app, written in Blood with `cell.Ui`: the same code runs as a Linux window,
an Android app and a web page.

Day and week views on a time grid, a month view, calendars you show or hide, repeating events and reminders. On a phone: the month and the day's agenda.

| Desktop | Phone width | Web |
|---|---|---|
| ![Week on the desktop](docs/week-desktop.webp) | ![Week at phone width](docs/week-phone.webp) | ![Week in the browser](docs/week-web.png) |

Light by default; it follows the system's light or dark setting (`CELL_SCHEME=light|dark` forces one). Dark:

![Week in the dark theme](docs/week-desktop-dark.webp)

## What it does

- Day and week views drawn on a canvas: events side by side where they overlap, a line at the time now; a tap on an event opens it, a tap on an empty hour makes one there, a tap on a day's name opens that day
- Month view with up to three events a day and a count of the rest; a second press on a day opens it
- A mini calendar to jump to any day; ‹ Today › and the keyboard to move
- Four calendars (Personal, Work, Family, Holidays) with their colours, shown or hidden
- The editor: title, place, day, all day or from–to, repeat (every day, weekday, week, month, year), reminder, calendar, notes; delete asks first
- Reminders: a banner and a toast when one is due (while the app is open)
- What is next in the coming two weeks, in the sidebar
- Events are kept in a file

## Keys (desktop)

| Keys | |
|---|---|
| Alt ← / Alt → | previous / next day, week or month |
| Ctrl T | today |
| Ctrl 1 / 2 / 3 | day / week / month |
| Ctrl N | new event |
| Ctrl Backspace | delete the open event |
| Esc | close the editor |

## Data

`~/.local/share/bloodcell/week/events.json` (`BLOODCELL_DATA=<dir>`: `<dir>/week/`). The web and Android builds keep events while the app runs.

## Code

| File | |
|---|---|
| `main.blood` | the views (the time grid's drawing and taps, the month, the editor, the phone), events and `main` |
| `model.blood` | events, repeats, a day's events, lanes for overlaps, reminders, month maths, with tests |
| `look.blood` | shared look, dates and numbers |

Components: `canvas` (the time grid, drawn with `cell.Paint`, taps read back), `calendar`, `grid` of `tap_col` cells (the month), `tap_row`, `check`, `segmented`, `date_picker`, `time_field`, `switch`, `select`, `text_box`, `text_area`, `alert`, `dialog`, `toast`, `nav_stack`, `Ui.every`, `Ui.save`.

`Week` holds the events (`Book`: events, hidden calendars), the day the view is on, the mode and the event being edited. The clock event and the ticks keep `now` and `today`; each tick checks reminders (`Book.due_reminders`). A tap on the grid comes back as `tap` with its point; `grid_hit` turns it into an event or an empty slot.

## Tests

`blood test` in this folder runs:

- the view moves by its period; a month day opens its day (`main.blood`)
- a tap on the grid opens an event or makes one in the empty hour (`main.blood`)
- editing times keeps the length; reminders show once (`main.blood`)
- repeats fall on the right days (`model.blood`)
- a day's events: all day first, then by time; hidden calendars stay out (`model.blood`)
- overlapping events share the width (`model.blood`)
- reminders come once, in time (`model.blood`)
- months move and the grid starts on a Monday (`model.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.3 MB |
| Start to window | 157 ms |
| Memory (resident) | 241.9 MB |
| Memory (peak) | 241.9 MB |
| CPU while idle | 0.8 % |
| Web (surface.wasm) | 1.7 MB |
| Android APK | 0.4 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh week linux      # -> apps/week/.bloodwork/bin/week
apps/build.sh week web        # -> apps/week/.bloodwork/web/site (serve the folder over http)
apps/build.sh week android    # -> apps/week/.bloodwork/android/week.apk (id dev.bloodcell.week)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Week` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/week && blood test`.

## Known gaps

- Reminders only while the app is open (no system notifications yet)
- No time zones: times are the device's
- Events are not dragged to move them on the grid (tap and edit the time)
- The web and Android builds start on 24 December 2026 (they have no clock for the app yet)

## Licence

MIT, as the rest of Bloodcell.
