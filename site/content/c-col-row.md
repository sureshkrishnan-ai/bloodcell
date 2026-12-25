# Column and row

Containers. A column puts its children one under the other; a row puts them side by side.

<figure class="shot"><img src="assets/shots/c-col-row.webp" width="400" height="143" alt="Column and row" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.col(cell.Layout { gap: 12.0, pad: 24.0 }) { mut ui =>
    ui.title("Order")
    ui.row(cell.Layout { gap: 8.0, align: "center" }) { mut ui =>
        ui.label("Total")
        ui.spacer()
        ui.label("€ 12.40")
    }
}
```

## Signature

```blood
pub fn Ui.col(mut u: Ui, l: Layout, body: |mut Ui| -> ())
pub fn Ui.row(mut u: Ui, l: Layout, body: |mut Ui| -> ())
```

The block after the call fills the container: every component written in it goes inside.

## Layout fields

| Field | Default | Meaning |
|---|---|---|
| `gap` | 0 | points between children |
| `pad` | 0 | points inside, on all four sides |
| `align` | `""` (stretch) | cross axis: `"start"`, `"center"`, `"end"` |
| `justify` | `""` (start) | main axis: `"center"`, `"end"`, `"between"` |
| `bg` | `""` (none) | fill colour (`"#2c2c2e"`) |
| `radius` | 0 | corner radius (with `bg`: a card) |
| `grow` | false | take the room left in the parent |
| `width`, `height` | -1 (natural) | a fixed size in points |

Full reference: [cell.Layout](api-layout.html).

## Stretch

With `align` left empty, children fill the cross axis: in a column every child is as wide as the column. That is
why buttons in a column are full width. Set `align: "start"` to keep their natural width.

## In Bloodwork

A form places controls at fixed positions instead (see [Panel](c-panel.html) for a box to group them).

## In TSX

```tsx
<View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>…</View>
```

## On each host

| Linux | Android |
|---|---|
| a box at its frame; children drawn at theirs | a `FrameLayout`; each child placed at the frame the core computed |

## Limits

- `pad` is the same on all sides; there is no margin, no wrap and no per-side padding in `cell.Layout`.
- A column does not scroll: one taller than its room is cut. Use [`ui.scroll`](c-scroll.html) for content that can
  be long.
