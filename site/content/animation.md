# Animation

Bloodcell has springs, timed curves and timelines: see [Springs and timing](fx-springs.html) (values that move
by themselves, frames only while they move) and the [Effects](effects.html) section. Ticks, below, are for things
that change on a clock (a timer, a feed): the app asks for a tick, changes a value in its state on each one, and the
screen is written again.

## Ticks

```blood
pub struct Pulse {
    t: i64 = 0
    running: bool = true
}

impl cell.App for Pulse {
    fn view(s: Self, mut ui: cell.Ui) {
        if s.running { ui.every(33) }
        let phase = (s.t % 60).to_f64() / 60.0
        let k = if phase < 0.5 { phase * 2.0 } else { 2.0 - phase * 2.0 }
        ui.col(cell.Layout { gap: 12.0, pad: 20.0 }) { mut ui =>
            ui.progress(k.to_f32())
            ui.row(cell.Layout { width: 40.0 + 160.0 * k.to_f32(), height: 12.0, bg: "#dc1f3a", radius: 6.0 }) { mut ui => }
            ui.busy_bar(s.t)
            ui.button("toggle", if s.running { "Pause" } else { "Play" })
        }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.ticked() { s.t = s.t + 1 }
        if e.pressed("toggle") { s.running = !s.running }
    }
}
```

Ask for ticks only while something moves: no `ui.every` call, no ticks, no work. Each tick rewrites the screen and
the core changes only the boxes that moved. Ticks do not run on Android yet.

## What moves by itself

| | Where |
|---|---|
| [Spinner](c-spinner.html) | turns on every host |
| [Busy bar](c-busy-bar.html) | moves one step per tick you count |
| Scrolling | the host's own momentum |

## TSX

`setTimeout`, `setInterval` and `requestAnimationFrame` work. `createAnimatedValue` exists so code written for
animated values runs, but its `timing` and `spring` jump straight to the end value; `interpolate` works.

## Blood's motion package

Blood ships `pkg/motion` (springs, easing curves, settle times) as pure functions. An app can use it today to
compute a value from the tick time:

```blood
// in package.blood: Dep { name: "motion", source: .Blood }
// let x = motion.ease_at(...)   (see pkg/motion/README.md)
```

## Not yet

- Transitions on style changes, keyframes, springs run by the host off the app's thread.
- Entering and leaving animations for elements, layout animation.
- Shaders behind a view.
- Reduced-motion setting.
- Ticks on Android.
