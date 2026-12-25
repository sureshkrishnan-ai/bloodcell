# Gestures and pointer effects

Pointer areas report where the pointer is, presses, pans with velocity and flings, and a pinch; ripple buttons
light up from the point pressed; anything can react to how near the pointer is.
[Source: src/effects/ui_effects.blood]({{repo}}/tree/main/src/effects/ui_effects.blood)

```blood
ui.pointer_area("swipe", "pan", cell.Layout { width: 372.0, height: 64.0 }) { mut ui => ... }

fn on(mut s: App, e: cell.Event) {
    if e.pointed("swipe") {
        let p = cell.Pointer.of(e.text)          // phase, x, y, dx, dy, vx, vy, inside, held, zoom, t
        if p.phase == "up" { s.fling = p.vx }    // points per second, smoothed
    }
}
```

| | |
|---|---|
| `ui.pointer_area(key, mode, layout, body)` | `"hover"` (moves and leaving; presses go to the controls inside), `"press"` (also down / up), `"pan"` (a press takes the pointer until let go) |
| `ui.pointer(key) -> cell.Pointer` | the last report, kept by the Ui (no app state needed) |
| `Pointer.near(cx, cy, radius)` | 1 on the point, falling smoothly to 0 at `radius`: proximity effects |
| `cell.falloff(dist, radius)`, `cell.fling_rest(x, v, friction)` | the same curve; where a fling comes to rest |
| `ui.ripple(key, glow, layout, body)` | a button that lights up from the point pressed; `Event.pressed(key)` on release over it |
| `ui.at(x, y, w, h, layout, body)`, `ui.dot`, `ui.blob` | boxes placed anywhere, circles and rounded boxes that keep their alpha: things that move |
| `ui.clip()`, `ui.shadow(blur, dy, alpha)`, `ui.gradient(from, to, vertical)` | on the box written last |

A fling: keep the release velocity and hand it to the spring that takes over:
`ui.spring_v("knob", target, cell.Spring.bouncy(), s.fling)`.

**Pinch.** The desktop hosts have one pointer: Ctrl + wheel reports phase `"zoom"` with the factor in `zoom`.
Two-finger pinch needs touch input in the hosts (not yet).

| Host | |
|---|---|
| Linux GPU | yes |
| Web | yes |
| Android | ripple and areas show; pointer reports are not sent by the Android views yet |
