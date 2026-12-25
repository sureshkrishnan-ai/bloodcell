# Tree

Items in levels. A row with deeper rows under it has a chevron that opens and closes it.

<figure class="shot"><img src="assets/shots/c-tree.webp" width="400" height="236" alt="Tree" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.tree("files", "Documents\n  Tax\n  Letters\nPictures\n  Holidays", s.file, 200.0)
```

```blood
if e.chosen("files") { s.file = e.index }
```

## Signature

```blood
pub fn Ui.tree(mut u: Ui, key: str, items: str, selected: i64, height: f32)
```

| Argument | Meaning |
|---|---|
| `items` | one per line; **two leading spaces per level** |
| `selected` | the highlighted line, `-1` for none |
| `height` | the box; rows scroll inside it |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a row was pressed; its **line number in `items`** in `e.index` |

Pressing a chevron opens or closes that row and sends no event. With `cell.Ui` the tree remembers which rows are
open, per key. Rows start closed.

The index counts every line of `items`, shown or hidden, so it does not change when rows open and close.

## In Bloodwork

Also on Bloodwork's Tool Palette: **TreeView** on the Data page ([Bloodwork › Data › TreeView](../bloodwork/palette-data.html#treeview)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| a scroll view of rows, chevrons stroked on the GPU | a `ScrollView` of layouts, chevrons by `IconView` |

## Parts

Line i is the pressable row at id + 10 + i × 4, its text at + 1, its chevron (press) at + 3. Rows are 30 points
tall and indented 16 points per level.

## Limits

- At most **247 lines**.
- `cell.Ui` cannot open rows from code (the open set is kept inside the `Ui`). In a form, set `_expanded`.
- No icons per row, no drag and drop, no editing.
