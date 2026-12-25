# Drag list

A list whose rows you drag into another order, or onto a drop target under it: tasks reordered, or dropped on
"Done".

See it live in the [Gallery](gallery.html) (Drag and drop).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.drag_list("tasks", s.tasks, "Drop here when it is done")
    if s.done != "" { ui.caption("Done: ${s.done}") }
}
fn on(mut s: Self, e: cell.Event) {
    if e.dropped("tasks") {
        if e.text == "target" {
            let rows = s.tasks.split("\n")
            if e.index >= 0 && e.index.to_u64() < rows.len() { s.done = rows[e.index.to_u64()].clone() }
            s.tasks = cell.list_remove(s.tasks, e.index)
        } else {
            s.tasks = cell.list_move(s.tasks, e.index, std.num.parse_i64(e.text) ?? 0)
        }
    }
}
```

## Signature

```blood
pub fn Ui.drag_list(mut u: Ui, key: str, items: str, target: str)
```

| Argument | Meaning |
|---|---|
| `items` | one row a line |
| `target` | the drop target's caption, under the list; `""` none |

While a row is dragged it is lifted (tinted, with an accent border) and an accent line shows where it would land;
the target lights up when the row is over it.

## Events

| Event | Details |
|---|---|
| `e.dropped(key)` | a row was dropped: the row in `e.index`; `e.text` `"N"` to put it before row N, or `"target"` |
| `e.chosen(key)` | a tap on a row: its index |

## Helpers

| Function | Gives |
|---|---|
| `cell.list_move(items, from, to)` | `items` with line `from` moved to before line `to` |
| `cell.list_remove(items, i)` | `items` without line `i` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **DragListBox** on the Lists page ([Bloodwork › Lists › DragListBox](../bloodwork/palette-lists.html#draglistbox)). Its properties, events and form fields are there.

## Limits

- Rows are text only; one drop target.
- No dragging between two lists, and the list does not scroll by itself while you drag near its edge.
