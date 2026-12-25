# Tables and trees

## A table from your data

```blood
pub struct Item { name: str = "", qty: i64 = 0, price: f64 = 0.0 }

fn rows_of(items: Vec<Item>, from: u64, count: u64) -> str {
    let out = ""
    for i in from..from + count {
        if i < items.len() {
            if out != "" { out.push("\n") }
            out.push("${clean(items[i].name)}\t${items[i].qty}\t${items[i].price}")
        }
    }
    out
}

fn clean(s: str) -> str { s.replace("\t", " ").replace("\n", " ") }
```

```blood
ui.table("stock", "Item\tQty\tPrice", rows_of(s.items, s.page.to_u64() * 40, 40), s.row, 320.0)
ui.pagination("page", ((s.items.len() + 39) / 40).to_i64(), s.page)
```

```blood
if e.chosen("stock") { s.row = e.index }                 // the row on this page
if e.chosen("page") { s.page = e.index; s.row = -1 }
```

A table shows 48 rows at most, so a page of 40 leaves room. The chosen row is on the current page: the item is
`s.page * 40 + s.row`.

## Formatting numbers

Blood prints `1.2` as `1.2`, not `1.20`. Format money yourself before building the row, for example by keeping
cents as an integer:

```blood
fn money(cents: i64) -> str {
    let c = cents % 100
    let pad = if c < 10 { "0" } else { "" }
    "${cents / 100}.${pad}${c}"
}
```

## A tree from a path list

Items are one per line with two spaces per level:

```blood
let items = "Documents\n  Tax\n    2025\n    2026\n  Letters\nPictures"
ui.tree("files", items, s.line, 260.0)
```

`e.index` is the line number in `items`. Keep the lines in a `Vec<str>` to find what was picked:

```blood
if e.chosen("files") {
    s.line = e.index
    s.picked_name = s.lines[e.index.to_u64()].trim()
}
```

Open rows are kept by the `Ui` (Blood code) or in `frmMain.<tree>_expanded` (forms).

## Limits

| | Most |
|---|---|
| table | 8 columns, 48 rows |
| tree | 247 lines |
| list | 247 rows |

No sorting, column widths, editing in cells or drag and drop.
