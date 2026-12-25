# cell.Layout

How a [row or column](c-col-row.html) lays out its children.

```blood
pub struct Layout {
    gap: f32 = 0.0
    pad: f32 = 0.0
    align: str = ""
    justify: str = ""
    bg: str = ""
    radius: f32 = 0.0
    grow: bool = false
    width: f32 = -1.0
    height: f32 = -1.0
}
```

| Field | Values | Style it sets |
|---|---|---|
| `gap` | points | `gap` |
| `pad` | points, all four sides | `padding` |
| `align` | `""` stretch, `"start"`, `"center"`, `"end"` | `alignItems` (`flex-start`, `center`, `flex-end`) |
| `justify` | `""` start, `"center"`, `"end"`, `"between"` | `justifyContent` (`center`, `flex-end`, `space-between`) |
| `bg` | a CSS colour, `""` none | `backgroundColor` |
| `radius` | points | `borderRadius` |
| `grow` | `true`: take the room left in the parent | `flexGrow: 1` |
| `width`, `height` | points; below 0: natural size | `width`, `height` |

Only fields you set are written: zero gap and pad, empty strings and `false` write nothing.

## Examples

```blood
cell.Layout { gap: 8.0 }                                  // a plain row or column
cell.Layout { gap: 8.0, align: "center" }                 // a row with its items centred vertically
cell.Layout { justify: "between", align: "center" }       // first item left, last right
cell.Layout { pad: 14.0, bg: "#2c2c2e", radius: 12.0 }   // a card
cell.Layout { grow: true }                                // fills what is left
cell.Layout { width: 240.0 }                              // a fixed-width side column
```

## Not in Layout

Margins, per-side padding, wrapping, `space-around`, `space-evenly`, min and max sizes, borders and shadows.
The core supports them all ([Style keys](api-style.html)); write them through [Ui.screen](api-ui-screen.html) or in
TSX.
