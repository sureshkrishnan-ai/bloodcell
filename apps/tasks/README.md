# Tasks

Lists, due dates, drag to reorder, a Today view. A [Bloodcell](../../README.md) app, written in Blood with `cell.Ui`: the same code runs as a Linux window,
an Android app and a web page.

Tasks in lists with due days and priorities; Today, Upcoming, All and Completed views; a quick-add line that understands “tomorrow”, “fri”, “!high” and “#Work”.

| Desktop | Phone width | Web |
|---|---|---|
| ![Tasks on the desktop](docs/tasks-desktop.webp) | ![Tasks at phone width](docs/tasks-phone.webp) | ![Tasks in the browser](docs/tasks-web.png) |

Light by default; it follows the system's light or dark setting (`CELL_SCHEME=light|dark` forces one). Dark:

![Tasks in the dark theme](docs/tasks-desktop-dark.webp)

## What it does

- Today (overdue first, then today's, then what you finished today), Upcoming (grouped by day), All, Completed, and your lists
- Quick add: “Call the bank tomorrow !high #Work” makes a task due tomorrow, high priority, in Work; days, “in 3 days”, dates, `!`…`!!!` and `#List` all work
- Tick tasks off; priorities and due days as badges (late ones in red)
- Arrange: drag tasks into a new order, or onto Done; Alt ↑ / Alt ↓ move the selected task
- The details: title, notes, due day (Today, Tomorrow, Next week or a date), priority, list; delete
- New lists
- Everything is kept in a file

## Keys (desktop)

| Keys | |
|---|---|
| Enter | add the task typed in the add line |
| Ctrl Enter | tick the selected task |
| Alt ↑ / Alt ↓ | move the selected task |
| Ctrl 1 … Ctrl 4 | Today, Upcoming, All, Completed |
| Ctrl Backspace | delete the selected task |
| Esc | close the details |

## Data

`~/.local/share/bloodcell/tasks/tasks.json` (`BLOODCELL_DATA=<dir>`: `<dir>/tasks/`). The web and Android builds keep tasks while the app runs.

## Code

| File | |
|---|---|
| `main.blood` | the screens, events and `main` |
| `model.blood` | tasks, views and their order, reordering, the quick-add parser, due-day words, with tests |
| `look.blood` | shared look, dates and numbers |

Components: `tap_row` rows with `check` and `status_badge`, `text_box` + `primary` (quick add), `drag_list` (Arrange, with a Done target), `toggle`, `chip`, `date_picker`, `segmented`, `select`, `text_area`, `dialog`, `toast`, `empty_state`, `nav_stack` (phone), `Ui.save`.

`Tasks` holds a `Store` (tasks, lists), today, the view, the selected task and the add line. Views are functions of the store (`shown`, `count`); presses tick, select and edit; `drag_list`'s drop events call `Store.reorder` or tick the task.

## Tests

`blood test` in this folder runs:

- the add line makes a task in the view's list; Today's are due today (`main.blood`)
- ticking a task and moving it with the keys (`main.blood`)
- quick add reads days, priorities and lists (`model.blood`)
- views pick their tasks and order them (`model.blood`)
- done, reorder and remove (`model.blood`)
- due days read as people say them (`model.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.2 MB |
| Start to window | 213 ms |
| Memory (resident) | 236.1 MB |
| Memory (peak) | 236.1 MB |
| CPU while idle | 0.6 % |
| Web (surface.wasm) | 1.7 MB |
| Android APK | 0.4 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh tasks linux      # -> apps/tasks/.bloodwork/bin/tasks
apps/build.sh tasks web        # -> apps/tasks/.bloodwork/web/site (serve the folder over http)
apps/build.sh tasks android    # -> apps/tasks/.bloodwork/android/tasks.apk (id dev.bloodcell.tasks)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Tasks` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/tasks && blood test`.

## Known gaps

- No reminders or repeating tasks yet
- The web and Android builds start on 24 December 2026 (no clock for the app there yet)

## Licence

MIT, as the rest of Bloodcell.
