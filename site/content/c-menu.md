# Menu

A button that opens a list of commands.

<figure class="shot"><img src="assets/shots/c-menu.webp" width="171" height="72" alt="Menu" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). Closed; pressing it opens the items under it.</figcaption></figure>

```blood
ui.menu("actions", "Actions", "Copy\nRename\nDelete")
ui.menu("more", "", "Settings\nAbout")        // caption "": shows ⋯
```

```blood
if e.chosen("actions") {
    if e.index == 2 { s.ask_delete = true }
}
```

## Signature

```blood
pub fn Ui.menu(mut u: Ui, key: str, caption: str, items: str)
```

| Argument | Meaning |
|---|---|
| `caption` | the button's text with a chevron; `""` shows a ⋯ icon only |
| `items` | one command per line |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a command was picked; its index in `e.index`. The menu closes. |

The `Ui` opens and closes the menu by itself.

## In Bloodwork

Also on Bloodwork's Tool Palette: **PopupMenu** on the Lists page ([Bloodwork › Lists › PopupMenu](../bloodwork/palette-lists.html#popupmenu)). Its properties, events and form fields are there.

## In TSX

TSX desktop apps have an application menu bar instead: see [Desktop menus](api-tsx-desktop.html).

## On each host

Boxes, text and icons: the same on Linux, Windows, macOS, the web and Android.

## How the list sits

At least 160 points wide, 32 points a row. In `cell.Ui` it goes in the flow under the button; in a form it floats.

## Parts

The button at the id, its text at + 1, its icon at + 3, the list at + 5, command i at id + 10 + i × 10.

## Limits

- No separators, icons, shortcuts or sub-menus.
- A press elsewhere does not close it; pressing the button again does.
- The list's border is `Theme.field` in `cell.Ui`, a fixed grey (`#48484a`) in designer forms.
