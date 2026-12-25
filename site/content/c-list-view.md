# List view

A list in the phone style: rows with an icon, an avatar or a picture in front, a title, a subtitle and a value on
the right, and section headers.

See it live in the [Gallery](gallery.html) (ListView, and the List entry's contacts).

```blood
const CONTACTS: str = "#Friends\n@Ada Lovelace\tAda Lovelace\tMathematician\t\n@Grace Hopper\tGrace Hopper\tAdmiral\t\n#Settings\ncell:user\tAccount\t\t\ncell:info\tNotifications\t\t3 new"

fn view(s: Self, mut ui: cell.Ui) {
    ui.list_view("contacts", CONTACTS, s.sel, -1.0)
}
fn on(mut s: Self, e: cell.Event) {
    if e.chosen("contacts") { s.sel = e.index }
}
```

## Signature

```blood
pub fn Ui.list_view(mut u: Ui, key: str, items: str, selected: i64, height: f32)
```

| Argument | Meaning |
|---|---|
| `items` | one row a line: `lead\tTitle\tSubtitle\tValue`; a line `#Title` is a section header |
| lead | `cell:<icon>` a [built-in icon](api-icons.html), `@Name` an [avatar](c-avatar.html) with initials, a picture file, or empty |
| `selected` | the highlighted row (its line), `-1` none |
| `height` | `> 0`: that tall, and the rows scroll; `-1`: as tall as its rows |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a row: its line in `items` (headers count as lines) in `e.index` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **ListView** on the Lists page ([Bloodwork › Lists › ListView](../bloodwork/palette-lists.html#listview)). Its properties, events and form fields are there.

## Limits

- No swipe actions, no reordering (see [drag list](c-drag-list.html)), no switches inside a row.
- All rows are made; for very long lists use a [virtual list](c-virtual-list.html).
