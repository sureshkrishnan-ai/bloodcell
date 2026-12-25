# Virtual list

A list of thousands of rows that only makes the rows on the screen (and a few around them). The rows are written
by a function of the row number, so the data can stay in your state and nothing is made for rows nobody sees.

See it live in the [Gallery](gallery.html) (List: 10,000 rows).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.virtual_list("orders", 10000, 36.0, 300.0, |i, mut ui| {
        ui.label("Order #${100000 + i}")
        ui.spacer()
        ui.caption("$$${(i * 37 % 900) + 10}.00")
    })
}
```

## Signature

```blood
pub fn Ui.virtual_list(mut u: Ui, key: str, count: u64, row_height: f32, height: f32, row: |u64, mut Ui| -> ())
```

| Argument | Meaning |
|---|---|
| `count` | how many rows |
| `row_height` | every row's height in points (all the same) |
| `height` | the list's height; `-1`: the room left in its parent |
| `row(i, mut ui)` | writes row `i` into a row box (its children side by side) |

The `Ui` follows the scroll offset itself and writes the rows that show after each scroll.

## Events

| Event | Details |
|---|---|
| `e.scrolled(key)` | the list scrolled: the offset in `e.text` (you need not handle it) |

Components in the rows send their own events; give them keys with the row number (`"open${i}"`).

## In Bloodwork

Also on Bloodwork's Tool Palette: **VirtualListBox** on the Lists page ([Bloodwork › Lists › VirtualListBox](../bloodwork/palette-lists.html#virtuallistbox)). Its properties, events and form fields are there.

## Limits

- Rows must all be the same height.
- No scroll-to-row from code, no sticky headers, no "load more" event at the end (watch `e.scrolled` and compare
  with `count * row_height`).
- On the GPU host the offset is read every 100 ms, so rows can show a frame late during a fast fling.
