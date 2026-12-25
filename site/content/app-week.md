# Week

A calendar: day, week and month, with reminders. [Source: apps/week/]({{repo}}/tree/main/apps/week)

Day and week views on a time grid, a month view, calendars you show or hide, repeating events and reminders. On a phone: the month and the day's agenda.

<figure class="shot"><img src="assets/apps/week-desktop.webp" width="1280" height="820" alt="Week on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/week-phone.webp" width="400" height="820" alt="Week at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/week-web.png" width="1280" height="800" alt="Week in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## What it does

- Day and week views drawn on a canvas: events side by side where they overlap, a line at the time now; a tap on an event opens it, a tap on an empty hour makes one there, a tap on a day's name opens that day
- Month view with up to three events a day and a count of the rest; a second press on a day opens it
- A mini calendar to jump to any day; ‹ Today › and the keyboard to move
- Four calendars (Personal, Work, Family, Holidays) with their colours, shown or hidden
- The editor: title, place, day, all day or from–to, repeat (every day, weekday, week, month, year), reminder, calendar, notes; delete asks first
- Reminders: a banner and a toast when one is due (while the app is open)
- What is next in the coming two weeks, in the sidebar
- Events are kept in a file

### Keys on the desktop

| Keys | |
|---|---|
| Alt ← / Alt → | previous / next day, week or month |
| Ctrl T | today |
| Ctrl 1 / 2 / 3 | day / week / month |
| Ctrl N | new event |
| Ctrl Backspace | delete the open event |
| Esc | close the editor |

## How it is built

**Screens and components.** `canvas` (the time grid, drawn with `cell.Paint`, taps read back), `calendar`, `grid` of `tap_col` cells (the month), `tap_row`, `check`, `segmented`, `date_picker`, `time_field`, `switch`, `select`, `text_box`, `text_area`, `alert`, `dialog`, `toast`, `nav_stack`, `Ui.every`, `Ui.save`.

**State and events.** `Week` holds the events (`Book`: events, hidden calendars), the day the view is on, the mode and the event being edited. The clock event and the ticks keep `now` and `today`; each tick checks reminders (`Book.due_reminders`). A tap on the grid comes back as `tap` with its point; `grid_hit` turns it into an event or an empty slot.

**Data.** `~/.local/share/bloodcell/week/events.json` (`BLOODCELL_DATA=<dir>`: `<dir>/week/`). The web and Android builds keep events while the app runs.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/week/main.blood) | the views (the time grid's drawing and taps, the month, the editor, the phone), events and `main` |
| [`model.blood`]({{repo}}/tree/main/apps/week/model.blood) | events, repeats, a day's events, lanes for overlaps, reminders, month maths, with tests |
| [`look.blood`]({{repo}}/tree/main/apps/week/look.blood) | shared look, dates and numbers |

## Code

### `grid_hit` (main.blood)

A tap on the canvas, read back: the column is the day, the height the time; events are found in their overlap lanes, an empty slot rounds to the half hour. The canvas's key carries its width, so `on` can do this without the window's size.

```blood
/// What a tap on the grid at (x, y) means: (the event's id, or -1 and the day and minute of the empty slot).
pub fn grid_hit(s: Week, first: i64, days: i64, w: f32, x: f32, y: f32) -> (i64, i64, i64) {
    let col = (w - GUTTER) / days.to_f32()
    if x < GUTTER { return (-1, -1, -1) }
    let k = ((x - GUTTER) / col).to_i64()
    if k < 0 || k >= days { return (-1, -1, -1) }
    let d = first + k
    if y < HEAD_PX { return (-2, d, -1) }
    let evs = Vec.new<Ev>()
    for e in s.b.on_day(d) { if e.start >= 0 { evs.push(e.clone()) } }
    let ls = lanes(evs)
    for i in 0..evs.len() {
        let e = evs[i].clone()
        let (lane, n) = ls[i]
        let top = y_of(e.start)
        let bottom = y_of(if e.end > e.start { e.end } else { e.start + 30 })
        let lw = (col - 6.0) / n.to_f32()
        let x0 = GUTTER + col * k.to_f32() + 3.0 + lw * lane.to_f32()
        if x >= x0 && x < x0 + lw && y >= top && y < bottom { return (e.id, d, e.start) }
    }
    let minute = FIRST_HOUR * 60 + ((y - HEAD_PX) / HOUR_PX * 2.0).to_i64() * 30
    (-1, d, minute)
}
```

### `lanes` (model.blood)

Overlapping events share the column: each gets the first free lane of its group, and the group's lane count sets the width.

```blood
/// Side-by-side places for a day's timed events that overlap: (lane, lanes in its group) for each event of
/// `evs` (all-day ones get (0, 1)).
pub fn lanes(evs: Vec<Ev>) -> Vec<(i64, i64)> {
    let lane = Vec.new<i64>()
    let ends = Vec.new<i64>()
    let group = Vec.new<i64>()
    let g: i64 = 0
    let group_end: i64 = -1
    for e in evs {
        if e.start < 0 { lane.push(0); group.push(-1); continue }
        if e.start >= group_end { g = g + 1; ends = Vec.new<i64>() }
        let l: i64 = -1
        for k in 0..ends.len() { if ends[k] <= e.start { l = k.to_i64(); break } }
        if l < 0 { ends.push(e.end); l = (ends.len() - 1).to_i64() } else { ends = set_at(ends, l.to_u64(), e.end) }
        if e.end > group_end || e.start >= group_end { group_end = if e.start >= group_end { e.end } else { e.end } }
        lane.push(l)
        group.push(g)
    }
    // the lanes each group needs
    let out = Vec.new<(i64, i64)>()
    for i in 0..lane.len() {
        if group[i] < 0 { out.push((0, 1)); continue }
        let most: i64 = 0
        for k in 0..lane.len() { if group[k] == group[i] && lane[k] + 1 > most { most = lane[k] + 1 } }
        out.push((lane[i], most))
    }
    out
}
```

### `occurs_on` (model.blood)

Repeats are a rule, not copies: every day, every weekday, every week, every month on the same date, every year.

```blood
/// Does `e` happen on `day`?
pub fn occurs_on(e: Ev, day: i64) -> bool {
    if day < e.day { return false }
    if e.repeat == 0 { return day == e.day }
    if e.repeat == 1 { return true }
    if e.repeat == 2 { return weekday(day) < 5 }
    if e.repeat == 3 { return (day - e.day) % 7 == 0 }
    let (_y0, m0, d0) = civil_from_days(e.day)
    let (_y, m, d) = civil_from_days(day)
    if e.repeat == 4 { return d == d0 }
    m == m0 && d == d0
}
```

## Tests

`blood test` in `apps/week`:

- the view moves by its period; a month day opens its day (`main.blood`)
- a tap on the grid opens an event or makes one in the empty hour (`main.blood`)
- editing times keeps the length; reminders show once (`main.blood`)
- repeats fall on the right days (`model.blood`)
- a day's events: all day first, then by time; hidden calendars stay out (`model.blood`)
- overlapping events share the width (`model.blood`)
- reminders come once, in time (`model.blood`)
- months move and the grid starts on a Monday (`model.blood`)

## Performance

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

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
renderer). See [Performance numbers](perf.html) for how they are taken.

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
