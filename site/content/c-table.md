# Table

Rows of cells under a header row. One row can be chosen.

<figure class="shot"><img src="assets/shots/c-table.webp" width="400" height="216" alt="Table" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.table("items", "Item\tQty\tPrice", "Apples\t3\t1.20\nBread\t1\t2.50", s.row, 180.0)
```

```blood
if e.chosen("items") { s.row = e.index }
```

## Signature

```blood
pub fn Ui.table(mut u: Ui, key: str, columns: str, rows: str, selected: i64, height: f32)
```

| Argument | Meaning |
|---|---|
| `columns` | column titles, separated by tabs (`\t`) |
| `rows` | one row per line, cells separated by tabs |
| `selected` | the highlighted row, `-1` for none |
| `height` | the box in points; rows scroll under the header |

Every column takes an equal share of the width. Rows are 32 points tall.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the row's index in `e.index` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Grid** on the Data page ([Bloodwork › Data › Grid](../bloodwork/palette-data.html#grid)). Its properties, events and form fields are there.

## Building rows from data

```blood
let rows = ""
for it in s.items {
    if rows != "" { rows.push("\n") }
    rows.push("${it.name}\t${it.qty}\t${it.price}")
}
ui.table("items", "Item\tQty\tPrice", rows, s.row, 200.0)
```

A cell must not contain a tab or a new line. See [Tables and trees](g-tables-trees.html).

## On each host

| Linux | Android |
|---|---|
| a rounded box; the rows in a scroll view | a layout with a `ScrollView` for the rows |

## Parts

| Id | Is |
|---|---|
| id + 1 | the header row; title c at id + 2 + c × 2 |
| id + 18 | the rows' scroll view |
| id + 20 + i × 20 | row i (press); cell c at + 2 + c × 2 |

## Limits

- At most **8 columns** and **48 rows**. More are not shown. For more rows, show one page at a time with
  [pagination](c-pagination.html).
- Columns are equal widths; no column widths, alignment, sorting, or editing in cells.
- Long cell text is not cut with an ellipsis.
