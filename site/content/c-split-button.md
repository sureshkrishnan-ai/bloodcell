# Split button

A button with ▾ beside it: the button does the usual thing, the ▾ opens the other ways to do it.

See it live in the [Gallery](gallery.html) (SplitButton, Button).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.split_button("save", "Save", "Save as…\nSave a copy\nExport as PDF")
    ui.caption(s.said)
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("save") { s.said = "Saved" }
    if e.chosen("save") { s.said = "Menu item ${e.index}" }
}
```

## Signature

```blood
pub fn Ui.split_button(mut u: Ui, key: str, caption: str, items: str)
```

| Argument | Meaning |
|---|---|
| `items` | the menu, one item a line |

## Events

| Event | Details |
|---|---|
| `e.pressed(key)` | the button |
| `e.chosen(key)` | a menu item: its index in `e.index` |

The menu opens and closes by itself (the `Ui` remembers it).

## In Bloodwork

Also on Bloodwork's Tool Palette: **SplitButton** on the Menus page ([Bloodwork › Menus › SplitButton](../bloodwork/palette-menus.html#splitbutton)). Its properties, events and form fields are there.

## Limits

- Only the plain look (the theme's raised fill); no main-colour variant.
- Menu items have no icons or shortcuts.
