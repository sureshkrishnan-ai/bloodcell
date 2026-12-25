# Sidebar layout

A sidebar beside the content. On a narrow screen (under 600 points) the sidebar hides and a ☰ button over the
content opens it as a drawer; a press beside the drawer, or on something inside it, closes it.

See it live in the [Gallery](gallery.html) (the Gallery's own window).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.sidebar_layout("side", 240.0, { mut ui =>
        ui.list("folders", "Inbox\nStarred\nSent", s.sel, -1.0)
    }, { mut ui =>
        ui.col(cell.Layout { pad: 20.0 }) { mut ui => ui.title(if s.sel == 0 { "Inbox" } else if s.sel == 1 { "Starred" } else { "Sent" }) }
    })
}
fn on(mut s: Self, e: cell.Event) {
    if e.chosen("folders") { s.sel = e.index }
}
```

## Signature

```blood
pub fn Ui.sidebar_layout(mut u: Ui, key: str, width: f32, side: |mut Ui| -> (), main: |mut Ui| -> ())
```

| Argument | Meaning |
|---|---|
| `width` | the sidebar's width in points (wide screens) |
| `side` | writes the sidebar (a column with padding 10 and gap 6, in the field colour) |
| `main` | writes the content; it takes the room left |

The layout takes the room left in its parent (flex 1), so a [scroll view](c-scroll.html) inside either part
scrolls. Whether the drawer is open is remembered by the `Ui`.

## Events

None of its own; the components inside send theirs.

## Limits

- The 600-point switch is fixed.
- The sidebar cannot be resized by dragging (use [resizable](c-resizable.html) for that) or collapsed on a wide screen.
- The drawer appears without sliding.
