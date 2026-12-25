# Dragger

A box you drag. Each move reports where the pointer is and how far it has moved since the drag began; your `on`
decides what moves. The base of drag-to-move, sliders of your own and drawing tools.

See it live in the [Gallery](gallery.html) (Drag and drop).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { height: 160.0, bg: "#1c1c1e", radius: 10.0 }) { mut ui =>
        ui.col(cell.Layout { height: s.y + 1.0 }) { mut ui => ui.label("") }
        ui.row(cell.Layout {}) { mut ui =>
            ui.col(cell.Layout { width: s.x + 1.0, height: 1.0 }) { mut ui => ui.label("") }
            ui.dragger("box", 110.0, 40.0) { mut ui => ui.label("Drag me") }
        }
    }
}
fn on(mut s: Self, e: cell.Event) {
    if e.dragged("box") {
        let d = cell.drag_of(e.text)
        if d.phase == "s" { s.held_x = s.x; s.held_y = s.y }
        s.x = clamp(s.held_x + d.dx, 0.0, 300.0)
        s.y = clamp(s.held_y + d.dy, 0.0, 110.0)
    }
}
```

The box is placed by spacers above and beside it; `clamp` is your own small function.

## Signature

```blood
pub fn Ui.dragger(mut u: Ui, key: str, w: f32, h: f32, body: |mut Ui| -> ())
```

`w` × `h` points (`-1`: its natural size), holding what `body` writes.

## Events

| Event | Details |
|---|---|
| `e.dragged(key)` | every move; `cell.drag_of(e.text)` reads it |

```blood
pub struct Drag {
    phase: str   // "s" start, "m" move, "e" end, "c" cancelled
    x: f32       // the pointer, in the box of the dragger's parent
    y: f32
    dx: f32      // moved since the start
    dy: f32
    w: f32       // that box's size
    h: f32
}
```

`d.ended()` is true for `"e"` and `"c"`; `d.tap()` for a drag that ended where it began (a press).

## On each host

Linux and the web: the pointer. Android: a touch.

## Limits

- The app moves the box itself (by state); there is no absolute-position helper, so movement is in whole layout
  steps of the spacers above.
- No drop targets for draggers (a [drag list](c-drag-list.html) has one); no drags between windows or from other apps.
