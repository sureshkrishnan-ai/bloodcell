# Context menu

A menu at a point on the screen, with sub-menus: for a row's ⋯ button or a right-click spot.

See it live in the [Gallery](gallery.html) (ContextMenu).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { gap: 8.0, pad: 16.0 }) { mut ui =>
        ui.button("more", "⋯")
        ui.caption(s.said)
    }
    ui.context_menu("ctx", s.open, 24.0, 64.0, "Open\nShare\n  Mail\n  Messages\n-\nDelete")   // last
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("more") { s.open = true }
    if e.chosen("ctx") {
        s.open = false
        if e.index >= 0 { s.said = e.text.clone() }
    }
}
```

## Signature

```blood
pub fn Ui.context_menu(mut u: Ui, key: str, open: bool, x: f32, y: f32, items: str)
```

| Argument | Meaning |
|---|---|
| `open` | shown while true |
| `x`, `y` | its top-left corner, in screen points |
| `items` | as a [menu bar](c-menu-bar.html)'s items: sub-menu items two spaces in, `-`, `~Disabled`, `Text\tShortcut` |

Write it last in the view, like a [dialog](c-dialog.html): it floats over everything.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | an item: its line in `e.index`, its path in `e.text`; `-1` when a press outside closed it |

Close it (set `open` to false) on either.

## In Bloodwork

Also on Bloodwork's Tool Palette: **PopupMenu** on the Basic page ([Bloodwork › Basic › PopupMenu](../bloodwork/palette-basic.html#popupmenu)); **ContextMenu** on the Menus page ([Bloodwork › Menus › ContextMenu](../bloodwork/palette-menus.html#contextmenu)). Their properties, events and form fields are there.

## Limits

- Right clicks do not reach apps yet (the GPU host gets only the left button), so open it from a button or a long
  press; you place it yourself.
- Near the right edge it is moved left to stay on the screen; you still choose the point.
