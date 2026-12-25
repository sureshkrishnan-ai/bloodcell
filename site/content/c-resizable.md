# Resizable

Two panes with a handle between them that you drag: folders and a message, an editor and its preview.
`resizable` puts them side by side, `resizable_rows` one over the other.

See it live in the [Gallery](gallery.html) (Resizable).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.resizable("panes", s.ratio, { mut ui =>
        ui.list("folders", "Inbox\nSent\nArchive", 0, -1.0)
    }, { mut ui =>
        ui.col(cell.Layout { pad: 16.0 }) { mut ui => ui.label("The open message") }
    })
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("panes") { s.ratio = (std.num.parse_f64(e.text) ?? 0.35).to_f32() }
}
```

## Signatures

```blood
pub fn Ui.resizable(mut u: Ui, key: str, ratio: f32, first: |mut Ui| -> (), second: |mut Ui| -> ())
pub fn Ui.resizable_rows(mut u: Ui, key: str, ratio: f32, first: |mut Ui| -> (), second: |mut Ui| -> ())
```

| Argument | Meaning |
|---|---|
| `ratio` | the first pane's share, 0 .. 1 |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | while the handle is dragged: the new ratio in `e.text` (kept within 0.1 .. 0.9) |

Store the ratio and pass it back; to keep it between runs, save it with your settings.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Splitter** on the Layout page ([Bloodwork › Layout › Splitter](../bloodwork/palette-layout.html#splitter)). Its properties, events and form fields are there.

## Limits

- Two panes; nest them for three.
- No minimum pane size in points, only the 0.1 .. 0.9 ratio; no collapse on double-click.
- For a fixed split without a handle use [split](c-split.html).
