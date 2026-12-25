# Grid

Cells of equal width in rows of a fixed number of columns: cards, photos, tiles. The last row is filled out with
empty cells so its cells keep the same width.

See it live in the [Gallery](gallery.html) (Card/Hero/Grid, and the Photos app).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.grid(if ui.w >= 900.0 { 3 } else { 2 }, 10.0) { mut ui =>
        for name in "Mon\nTue\nWed\nThu\nFri".split("\n") {
            ui.card { mut ui => ui.label(name) }
        }
    }
}
```

## Signature

```blood
pub fn Ui.grid(mut u: Ui, columns: i64, gap: f32, body: |mut Ui| -> ())
```

| Argument | Meaning |
|---|---|
| `columns` | cells in a row |
| `gap` | points between cells, across and down |
| `body` | every component it writes at the top level is one cell |

Choose the number of columns from the screen's width (`ui.w`) for a grid that fits phones and desktops.

## Events

None of its own.

## Limits

- No cells spanning several columns or rows; no named areas.
- Rows are as tall as their tallest cell; there is no masonry layout.
- All cells are made; a grid of thousands of pictures needs paging (a [virtual list](c-virtual-list.html) of rows).
