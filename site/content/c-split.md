# Split

Two panes side by side with a line between them.

<figure class="shot"><img src="assets/shots/c-split.webp" width="273" height="256" alt="Split" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.split(0.35, { mut ui =>
    ui.list("folders", s.folders, s.folder, 400.0)
}, { mut ui =>
    ui.title(s.folder_name)
    ui.label(s.details)
})
```

## Signature

```blood
pub fn Ui.split(mut u: Ui, ratio: f32, first: |mut Ui| -> (), second: |mut Ui| -> ())
```

| Argument | Meaning |
|---|---|
| `ratio` | the first pane's share of the width, 0 … 1 |
| `first`, `second` | what goes in each pane (each a column) |

The split grows to take the room left in its parent. The line between is 1 point of `Theme.raised`.

## On each host

Boxes: the same on Linux, Windows, macOS, the web and Android.

## In Bloodwork

Also on Bloodwork's Tool Palette: **SplitView** on the Layout page ([Bloodwork › Layout › SplitView](../bloodwork/palette-layout.html#splitview)). Its properties, events and form fields are there.

## Limits

- The line cannot be dragged: the ratio is yours to change.
- Side by side only; for top and bottom, use a column with two `grow` children.
- The panes have no padding. Put a `ui.col(cell.Layout { pad: 12.0 })` inside each.
