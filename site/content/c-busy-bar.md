# Busy bar

A progress bar without a known end: a segment that moves along the track. For a known fraction use
[progress](c-progress.html).

See it live in the [Gallery](gallery.html) (Progress).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.caption(if s.busy { "Syncing…" } else { "Up to date" })
    if s.busy {
        ui.busy_bar(s.phase)
        ui.every(50)
    }
    ui.button("toggle", if s.busy { "Stop" } else { "Sync" })
}
fn on(mut s: Self, e: cell.Event) {
    if e.ticked() { s.phase = s.phase + 1 }
    if e.pressed("toggle") { s.busy = !s.busy }
}
```

## Signature

```blood
pub fn Ui.busy_bar(mut u: Ui, phase: i64)
```

The segment moves one step each time `phase` goes up. Ask for ticks with [`ui.every`](api-shortcuts-timers.html)
while the bar is shown and count them in your state; with no ticks it stands still.

## Events

None.

## In Bloodwork

Also on Bloodwork's Tool Palette: **BusyBar** on the Feedback page ([Bloodwork › Feedback › BusyBar](../bloodwork/palette-feedback.html#busybar)). Its properties, events and form fields are there.

## Limits

- It moves in steps of your ticks, not in a smooth animation of the host; 50 ms ticks look smooth enough.
- Each tick writes the screen again: keep the screen small while it runs (see [Performance](g-performance.html)).
