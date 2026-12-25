# Dialogs and overlays

Dialogs, toasts and open menus sit over the rest of the screen. Three rules:

1. **Write them last** in your view: what comes later draws over what comes before.
2. **They do not close themselves**: your state says whether they are shown.
3. **A dialog takes every press** while it is open.

## Confirm before deleting

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { gap: 10.0, pad: 20.0 }) { mut ui =>
        ui.list("files", s.files, s.picked, 300.0)
        ui.button("delete", "Delete")
    }
    ui.dialog("sure", s.asking, "Delete this file?", "You cannot undo this.", "Cancel\nDelete")
    ui.toast(s.note, s.note != "")
}

fn on(mut s: Self, e: cell.Event) {
    s.note = ""                                   // any event hides the toast
    if e.chosen("files") { s.picked = e.index }
    if e.pressed("delete") && s.picked >= 0 { s.asking = true }
    if e.pressed("sure") { s.asking = false }     // a press outside the card
    if e.chosen("sure") {
        s.asking = false
        if e.index == 1 { remove_picked(mut s); s.note = "Deleted" }
    }
}
```

## Toasts

A toast shows while its `shown` is true. Hide it on the next event, as above, or on a tick from
[Ui.every](api-shortcuts-timers.html).

## Menus and drop-downs

`select`, `menu` and `date_picker` open and close by themselves (the `Ui` remembers it).

| Where | The open list |
|---|---|
| `cell.Ui` | goes in the flow: what follows moves down while it is open |
| designer form | floats over the form |

In `cell.Ui`, put a drop-down near the end of a column, or in a row of its own, so the screen does not jump much.

## In a form

The designer draws drop-downs, menus, date pickers, hints, toasts and dialogs after every other control. A dialog
is opened with `frmMain.dlg_x = true`; the generated code closes it and sets `frmMain.dlg_x_choice` before your
`on_choose` handler.

## Limits

- Escape does not close dialogs or menus by itself; bind it with [Ui.shortcut](api-shortcuts-timers.html).
- A press outside an open menu does not close it.
- Popovers are not anchored to a component; sheets appear rather than slide ([Popover](c-popover.html),
  [Sheet](c-sheet.html), [Command palette](c-command-palette.html)).
