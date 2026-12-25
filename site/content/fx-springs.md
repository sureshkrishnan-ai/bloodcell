# Springs and timing

Animated values for `cell.Ui` apps: you write the value you want, and get back the value to draw this frame.
[Source: src/effects/motion.blood]({{repo}}/tree/main/src/effects/motion.blood),
[ui_motion.blood]({{repo}}/tree/main/src/effects/ui_motion.blood)

```blood
fn view(s: Drawer, mut ui: cell.Ui) {
    // where the drawer should be; the spring gets it there
    let x = ui.spring("drawer", if s.open { 0.0 } else { -280.0 }, cell.Spring.smooth())
    ui.at(x, 0.0, 280.0, -1.0, cell.Layout { bg: "#ffffff", pad: 16.0 }) { mut ui =>
        ui.label("Drawer")
    }
}
```

The Ui keeps each value's motion between screens (by its key). Sending a value somewhere new while it is still
moving starts the new motion from where it is **and how fast it moves**, so it never jumps. While anything moves
the host draws again every frame (the app also gets `Event.frame`); once everything has arrived no more frames are
asked for, so a still app uses no CPU.

## Springs

| | |
|---|---|
| `cell.Spring.new(omega, zeta)` | angular frequency (rad/s) and damping ratio (1: no overshoot) |
| `cell.Spring.physical(stiffness, damping, mass)` | as physics writes it: `(170, 26, 1)` smooth, `(260, 14, 1)` bouncy |
| `cell.Spring.response(seconds, damping_ratio)` | as designers write it: settles in about `seconds` |
| `.smooth()` `.snappy()` `.bouncy()` `.gentle()` `.follow()` `.wobbly()` | named springs |
| `s.sample(x0, v0, target, t)` | position and velocity after `t` s (closed form, all three damping cases) |
| `s.settle(eps)`, `s.overshoot()` | time to arrive, how far past the target it goes |

## Values in a view

| | |
|---|---|
| `ui.spring(key, target, spring) -> f32` | a spring to `target` |
| `ui.spring_v(key, target, spring, velocity)` | adds `velocity` when the target changes (a fling) |
| `ui.spring_from(key, from, target, spring)` | starts at `from` the first time (things arriving) |
| `ui.tween(key, target, ms, ease)` | a timed curve |
| `ui.fade(key, target, ms)` | an opacity; kept (short) under reduced motion |
| `ui.play(key, timeline, run)` | a timeline, started again whenever `run` changes |
| `ui.snap(key, x)` / `ui.target(key, none)` / `ui.velocity(key)` | follow a finger exactly; where it is going; how fast |
| `ui.animate()` | ask for the next frame yourself (motion you step in `on`) |

## Easing and timelines

`cell.Ease`: `Linear`, `InSine` `OutSine` `InOutSine`, `InQuad` `OutQuad` `InOutQuad`, `InCubic` `OutCubic`
`InOutCubic`, `Bezier(x1, y1, x2, y2)` (CSS's cubic-bezier), `Ease.parse("out-cubic")`.

A timeline is steps one after another; several read with the same `run` play side by side, and `delayed` or
`cell.stagger(i, ms)` offset them:

```blood
let pop = cell.Timeline.from(0.0)
    .to(1.2, 160.0, cell.Ease.OutCubic)       // a timed step
    .wait(60.0)                                // a delay
    .spring_to(1.0, cell.Spring.bouncy())      // a spring from where the step ended
for i in 0..5 {
    let k = ui.play("card:${i}", pop.delayed(cell.stagger(i, 90.0)), s.deals)   // one after another
}
```

## Calm, speed and reduced motion

`cell.MotionPrefs { calm, speed, reduced }` goes through every spring and timeline: **calm** makes every spring
critically damped (nothing overshoots), **speed** scales springs and durations, **reduced** makes values arrive at
once and keeps only short fades (the system's reduce-motion setting). Set it with `ui.motion_prefs(p)`; read an env
variable or a form property with `cell.MotionPrefs.parse("calm, speed=1.5")`.

## Forms: transitions without code

A designer form (or any element) with the style **transition** (`"smooth"`, `"snappy"`, `"bouncy"`, `"gentle"`,
`"250ms"`, `"spring(0.4, 0.2)"`, `"none"`) glides between its hover, pressed and normal colours, its opacity and its
place, on the GPU, with no work for the app:

```blood
ui.button("save", "Save")
ui.style("transition", "snappy")
```

## Hosts

| Host | |
|---|---|
| Linux GPU | yes: frames at 16 ms while values move, none when still |
| Web (effects build) | yes (`examples/effects/build-web.sh` adds the clock; the generic web bridge has no clock yet, so values arrive at once there) |
| Android | values arrive at once (no clock in the Android step yet) |

## Credits

The closed-form spring, settle time, overshoot and the calm / speed / reduced rules are ported from
[smooth](https://github.com/fursonek/smooth)'s `motion` crate (MIT OR Apache-2.0); the keyed springs a view asks
for by name follow [bone-native](https://github.com/tuancookiez-hub/bone-native) (MIT). See `THIRD_PARTY.md`.
