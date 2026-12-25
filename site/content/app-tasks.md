# Tasks

Lists, due dates, drag to reorder, a Today view. [Source: apps/tasks/]({{repo}}/tree/main/apps/tasks)

Tasks in lists with due days and priorities; Today, Upcoming, All and Completed views; a quick-add line that understands “tomorrow”, “fri”, “!high” and “#Work”.

<figure class="shot"><img src="assets/apps/tasks-desktop.webp" width="1160" height="740" alt="Tasks on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/tasks-phone.webp" width="400" height="820" alt="Tasks at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/tasks-web.png" width="1280" height="800" alt="Tasks in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## What it does

- Today (overdue first, then today's, then what you finished today), Upcoming (grouped by day), All, Completed, and your lists
- Quick add: “Call the bank tomorrow !high #Work” makes a task due tomorrow, high priority, in Work; days, “in 3 days”, dates, `!`…`!!!` and `#List` all work
- Tick tasks off; priorities and due days as badges (late ones in red)
- Arrange: drag tasks into a new order, or onto Done; Alt ↑ / Alt ↓ move the selected task
- The details: title, notes, due day (Today, Tomorrow, Next week or a date), priority, list; delete
- New lists
- Everything is kept in a file

### Keys on the desktop

| Keys | |
|---|---|
| Enter | add the task typed in the add line |
| Ctrl Enter | tick the selected task |
| Alt ↑ / Alt ↓ | move the selected task |
| Ctrl 1 … Ctrl 4 | Today, Upcoming, All, Completed |
| Ctrl Backspace | delete the selected task |
| Esc | close the details |

## How it is built

**Screens and components.** `tap_row` rows with `check` and `status_badge`, `text_box` + `primary` (quick add), `drag_list` (Arrange, with a Done target), `toggle`, `chip`, `date_picker`, `segmented`, `select`, `text_area`, `dialog`, `toast`, `empty_state`, `nav_stack` (phone), `Ui.save`.

**State and events.** `Tasks` holds a `Store` (tasks, lists), today, the view, the selected task and the add line. Views are functions of the store (`shown`, `count`); presses tick, select and edit; `drag_list`'s drop events call `Store.reorder` or tick the task.

**Data.** `~/.local/share/bloodcell/tasks/tasks.json` (`BLOODCELL_DATA=<dir>`: `<dir>/tasks/`). The web and Android builds keep tasks while the app runs.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/tasks/main.blood) | the screens, events and `main` |
| [`model.blood`]({{repo}}/tree/main/apps/tasks/model.blood) | tasks, views and their order, reordering, the quick-add parser, due-day words, with tests |
| [`look.blood`]({{repo}}/tree/main/apps/tasks/look.blood) | shared look, dates and numbers |

## Code

### `quick` (model.blood)

The quick-add line: words for days (today, tomorrow, a weekday, in 3 days, a date), priorities (`!` to `!!!`) and lists (`#Work`); the rest is the title.

```blood
/// "Call the bank tomorrow !high #Work": the title, and the day, priority and list the words give.
/// Days: today, tomorrow, a weekday name (the next one), "in 3 days", or 2026-12-31. Priorities: !, !!, !!!,
/// !low, !medium, !high. Lists: #Name.
pub fn quick(line: str, today: i64, list: str) -> Task {
    let t = Task { list: list.clone() }
    let words = Vec.new<str>()
    let ws = line.trim().split(" ")
    let k = 0u64
    while k < ws.len() {
        let w = ws[k].trim()
        let wl = w.lower()
        if w == "" { k = k + 1; continue }
        if wl == "today" { t.due = today }
        else if wl == "tomorrow" { t.due = today + 1 }
        else if wl == "in" && k + 2 < ws.len() && (ws[k + 2].lower() == "days" || ws[k + 2].lower() == "day") && int(ws[k + 1], -1) >= 0 {
            t.due = today + int(ws[k + 1], 0)
            k = k + 2
        }
        else if day_word(wl) >= 0 {
            let d = day_word(wl)
            let ahead = (d - weekday(today) + 7) % 7
            t.due = today + (if ahead == 0 { 7 } else { ahead })
        }
        else if parse_iso(w, -1) >= 0 { t.due = parse_iso(w, -1) }
        else if w == "!" || wl == "!low" { t.prio = 1 }
        else if w == "!!" || wl == "!medium" { t.prio = 2 }
        else if w == "!!!" || wl == "!high" { t.prio = 3 }
        else if w.len() > 1 && w.starts_with("#") { t.list = w[1..w.len()].clone() }
        else { words.push(w.clone()) }
        k = k + 1
    }
    let title = ""
    for i in 0..words.len() {
        if i > 0 { title.push(" ") }
        title.push(words[i])
    }
    t.title = title
    t
}
```

### `Store.reorder` (model.blood)

A drag in Arrange: the view's tasks get places 0, 1, 2... in their new order, the rest keep theirs after.

```blood
/// Moves the task at place `src` of `order` (a view's task indexes) to before place `to` (order.len(): the end):
/// the view's tasks get places 0, 1, 2... in the new order.
pub fn Store.reorder(mut st: Store, order: Vec<u64>, src: u64, to: u64) {
    if src >= order.len() { return }
    let moved = Vec.new<u64>()
    for k in 0..order.len() {
        if k == to { moved.push(order[src]) }
        if k != src { moved.push(order[k]) }
    }
    if to >= order.len() { moved.push(order[src]) }
    let base: i64 = 0
    for k in 0..moved.len() { st.tasks[moved[k]].order = base + k.to_i64() }
    // the rest keep their places after these
    for i in 0..st.tasks.len() {
        let inside = false
        for m in moved { if m == i { inside = true } }
        if !inside { st.tasks[i].order = st.tasks[i].order + moved.len().to_i64() }
    }
}
```

### `add_now` (main.blood)

Adding: in Today a task without a day is due today; the list's name is matched to an existing one.

```blood
fn add_now(mut s: Tasks) {
    if s.add.trim() == "" { return }
    let list = if s.v >= 4 { view_name(s.st, s.v) } else { "Personal" }
    let t = quick(s.add, s.today, list)
    if t.title == "" { return }
    // a task added in Today is due today unless it says otherwise
    if s.v == 0 && t.due < 0 { t.due = s.today }
    t.list = list_named(s.st, t.list)
    let _ = s.st.add(t)
    say(mut s, "Added “${t.title}”${if t.due >= 0 { " · ${due_text(t.due, s.today)}" } else { "" }}")
    s.add = ""
    s.gen = s.gen + 1
}
```

## Tests

`blood test` in `apps/tasks`:

- the add line makes a task in the view's list; Today's are due today (`main.blood`)
- ticking a task and moving it with the keys (`main.blood`)
- quick add reads days, priorities and lists (`model.blood`)
- views pick their tasks and order them (`model.blood`)
- done, reorder and remove (`model.blood`)
- due days read as people say them (`model.blood`)

## Performance

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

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
renderer). See [Performance numbers](perf.html) for how they are taken.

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
