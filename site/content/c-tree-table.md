# Tree table

A [tree](c-tree.html) with columns: folders with their sizes and kinds, rows that open and close by their chevron.

See it live in the [Gallery](gallery.html) (TreeTable).

```blood
const FILES: str = "src\t\tfolder\n  main.blood\t4 KB\tBlood\n  ui.blood\t12 KB\tBlood\nassets\t\tfolder\n  logo.png\t20 KB\tPNG\nREADME.md\t2 KB\tMarkdown"

fn view(s: Self, mut ui: cell.Ui) {
    ui.tree_table("files", "Name:3\tSize:1\tKind:1", FILES, s.sel, 260.0)
}
fn on(mut s: Self, e: cell.Event) {
    if e.chosen("files") { s.sel = e.index }
}
```

## Signature

```blood
pub fn Ui.tree_table(mut u: Ui, key: str, columns: str, items: str, selected: i64, height: f32)
```

| Argument | Meaning |
|---|---|
| `columns` | titles, tab-separated, with `:weight` as in the [data table](c-data-table.html) |
| `items` | one row a line; **two leading spaces per level**; cells tab-separated |
| `selected` | the highlighted row (its line number), `-1` none |
| `height` | points tall; the rows scroll inside |

Which rows are open is remembered by the `Ui` between screens (by key); you do not store it.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a row: its line in `items` (not its place on the screen) in `e.index` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **TreeGrid** on the Data page ([Bloodwork › Data › TreeGrid](../bloodwork/palette-data.html#treegrid)). Its properties, events and form fields are there.

## Limits

- No sorting by column (sort your lines yourself, keeping children under their parent).
- Rows start closed; there is no call to open a row from code.
- No icons per row other than the chevron.
