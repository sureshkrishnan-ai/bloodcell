# Canvas

Drawings of your own: a chart nobody ships, a game board, a signature, a map. Build a `cell.Paint`, draw on it, and
show it with `ui.canvas`. Every call is on the [Canvas component](c-canvas.html) page.

```blood
pub struct Sketch {
    dots: Vec<f32> = Vec.new<f32>()
}

impl cell.App for Sketch {
    fn view(s: Self, mut ui: cell.Ui) {
        let p = cell.Paint.new(300.0, 200.0)
        p.fill_rect(0.0, 0.0, 300.0, 200.0, "#14233a")
        p.fill_circle(240.0, 50.0, 24.0, "#ffd60a")
        p.line(0.0, 160.0, 300.0, 140.0, "#30d158", 3.0)
        p.text(12.0, 24.0, "Tap to paint", "#ffffff", 14.0)
        let i = 0u64
        while i + 1 < s.dots.len() { p.fill_circle(s.dots[i], s.dots[i + 1], 5.0, "#ff375f"); i = i + 2 }
        ui.col(cell.Layout { pad: 16.0 }) { mut ui => ui.canvas("pad", 300.0, 200.0, p) }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.tapped("pad") { s.dots.push(cell.tap_x(e.text)); s.dots.push(cell.tap_y(e.text)) }
    }
}
```

## When it is drawn

The drawing is part of the screen: `view` builds it from the state each time, and the core keeps it as one element
whose strokes, fills and labels the host draws. Taps come back with their position.

## The operations

Lines and polylines, rectangles (stroked and filled), filled polygons, arcs, circles, pie slices and text, each with
a CSS colour. Coordinates are points from the canvas's top left.

| Host | Draws with |
|---|---|
| GPU host | Blood ui's canvas strokes and triangles |
| Android | a canvas view |

## Charts and plots

Ready-made charts are components: [line](c-line-chart.html), [bar](c-bar-chart.html), [donut](c-donut-chart.html)
and [more](c-charts-more.html). TSX apps have [`Plot`](c-plot.html).

## Not yet

- Gradients, clipping, transforms (rotate, scale), dashed lines.
- SVG path data (`M 0 0 L ...`) and Bézier curves.
- Images drawn on a canvas, pixel access.
- Driving a drawing from animated values without rewriting the screen.
- Drags on a canvas (taps only); a canvas in TSX (`Plot` covers charts).
- Large drawings: Blood ui caps a canvas at 256 strokes and 128 triangles per batch.

## In the apps

[Week](app-week.html) draws its day and week grid (hours, days, the line at the time now) on a canvas and reads taps on it against the canvas's width to make an event in an empty slot; [Ledgerline](app-ledgerline.html) draws its price chart, with axis labels, on a canvas. Both are worth reading for real canvas code.
