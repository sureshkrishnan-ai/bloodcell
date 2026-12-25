# Data table

A table with weighted columns, headers that sort, a highlighted row, an optional check box column and a message
when there are no rows.

See it live in the [Gallery](gallery.html) (DataTable).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.data_table("stocks", "Symbol:1\tName:2\tPrice:1", s.rows,
                  cell.TableView { sort: s.sort, desc: s.desc, selected: s.sel, checks: true, checked: s.checked.clone() })
    ui.caption("${cell.count_marked(s.checked)} checked")
}
fn on(mut s: Self, e: cell.Event) {
    if e.sorted("stocks") {
        s.sort = e.index
        s.desc = e.text == "desc"
        s.rows = cell.sort_rows(s.rows, e.index, s.desc)
    }
    if e.chosen("stocks") { s.sel = e.index }
    if e.changed("stocks") { s.checked = e.text.clone() }
}
```

## Signature

```blood
pub fn Ui.data_table(mut u: Ui, key: str, columns: str, rows: str, v: TableView)

pub struct TableView {
    sort: i64 = -1         // the sorted column, -1 none
    desc: bool = false     // falling instead of rising
    selected: i64 = -1     // the highlighted row
    checks: bool = false   // a check box column
    checked: str = ""      // the checked rows, ",1,4,"
    empty: str = "No rows" // shown when there are no rows
    height: f32 = -1.0     // points tall (rows scroll); -1: up to eight rows
}
```

| Argument | Meaning |
|---|---|
| `columns` | titles, tab-separated; `"Name:2"` gives a column twice the width of a `:1` column |
| `rows` | one row a line, cells tab-separated |

## Events

| Event | Details |
|---|---|
| `e.sorted(key)` | a header: the column in `e.index`, `"asc"` or `"desc"` in `e.text` |
| `e.chosen(key)` | a row: its index in `e.index` |
| `e.changed(key)` | a check box: the new checked list in `e.text` (`",1,4,"`) |

The table does not sort or check by itself: store what the event says and pass it back.

## Helpers

| Function | Does |
|---|---|
| `cell.sort_rows(rows, col, desc)` | rows sorted by one cell; numbers by value, text in any case; equal rows keep their order |
| `cell.count_marked(checked)` | how many rows a checked list holds |

## In Bloodwork

Also on Bloodwork's Tool Palette: **DataGrid** on the Data page ([Bloodwork › Data › DataGrid](../bloodwork/palette-data.html#datagrid)). Its properties, events and form fields are there.

## Limits

- Cells are plain text: no pictures, buttons or colours inside a cell.
- No column resizing by dragging, no column reordering.
- Rows are all made: for thousands of rows use a [virtual list](c-virtual-list.html).
