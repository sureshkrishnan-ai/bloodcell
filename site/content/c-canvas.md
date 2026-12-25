# Canvas

A box you draw in with lines, shapes, fills and text, and that reports where it was tapped. For pictures that
components do not cover: a sketch, a gauge, a game board, a signature.

See it live in the [Gallery](gallery.html) (Canvas).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    let p = cell.Paint.new(320.0, 200.0)
    p.fill_rect(0.0, 0.0, 320.0, 200.0, "#1d2a44")
    p.fill_circle(250.0, 50.0, 24.0, "#ffd60a")
    p.fill_poly([0.0, 200.0, 110.0, 110.0, 220.0, 200.0], "#2f5d3a")
    p.polyline([0.0, 180.0, 80.0, 170.0, 160.0, 185.0, 320.0, 172.0], "#8e8e93", 2.0)
    p.text(12.0, 12.0, "Tap to paint", "#ffffff", 14.0)
    for d in s.dots.split(";") {
        let f = d.split(",")
        if f.len() == 2 { p.fill_circle((std.num.parse_f64(f[0]) ?? 0.0).to_f32(), (std.num.parse_f64(f[1]) ?? 0.0).to_f32(), 5.0, "#ff453a") }
    }
    ui.canvas("paint", 320.0, 200.0, p)
}
fn on(mut s: Self, e: cell.Event) {
    if e.tapped("paint") {
        let d = "${cell.tap_x(e.text)},${cell.tap_y(e.text)}"
        s.dots = if s.dots == "" { d } else { "${s.dots};${d}" }
    }
}
```

## Signature

```blood
pub fn Ui.canvas(mut u: Ui, key: str, w: f32, h: f32, p: Paint)
pub fn Paint.new(w: f32, h: f32) -> Paint
```

The drawing is made fresh in every `view` from your state, like the rest of the screen. Positions are points in
the `w` × `h` box, (0, 0) at the top left.

## Paint

| Call | Draws |
|---|---|
| `p.line(x1, y1, x2, y2, colour, width)` | a straight line |
| `p.polyline([x0, y0, x1, y1, …], colour, width)` | a line through points |
| `p.rect(x, y, w, h, colour, width)` | a rectangle's outline |
| `p.fill_rect(x, y, w, h, colour)` | a filled rectangle |
| `p.fill_poly([x0, y0, …], colour)` | a filled polygon (fanned from the first point: convex shapes come out right) |
| `p.arc(cx, cy, r, a0, a1, colour, width)` | part of a circle, degrees, 0 at 3 o'clock, clockwise |
| `p.circle(cx, cy, r, colour, width)` | a circle's outline |
| `p.fill_circle(cx, cy, r, colour)` | a filled circle |
| `p.pie(cx, cy, r, a0, a1, colour)` | a filled wedge |
| `p.text(x, y, text, colour, size)` | one line of text, its top-left corner at x, y |

Colours are CSS (`"#0a84ff"`, `"rgba(255,69,58,0.5)"`). Fills are drawn first, then lines, then text, whatever the
order of the calls.

## Events

| Event | Details |
|---|---|
| `e.tapped(key)` | a press: `"X Y"` in `e.text`; `cell.tap_x(e.text)`, `cell.tap_y(e.text)` read it |

## On each host

Linux and the web: strokes and triangles through the GPU. Android: a `PlotView` that draws the same commands.

## In Bloodwork

Also on Bloodwork's Tool Palette: **PaintBox** on the Data page ([Bloodwork › Data › PaintBox](../bloodwork/palette-data.html#paintbox)). Its properties, events and form fields are there.

## Limits

- No pictures, gradients, clipping, transforms or dashed lines; no drags (only taps): combine with a
  [dragger](c-dragger.html).
- Drawing order is fixed (fills, lines, text), so a line cannot be under a fill.
- On the GPU host one canvas draws at most 256 strokes and 128 filled triangles per frame; more are dropped.
- Not redrawn on its own: animate with [`ui.every`](api-shortcuts-timers.html) ticks and new state.
