# Dialog

A modal dialog over the whole screen: a title, a message and buttons. It takes every press until it closes.

<figure class="shot"><img src="assets/shots/c-dialog.webp" width="376" height="179" alt="Dialog" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). The dialog is open.</figcaption></figure>

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { pad: 24.0 }) { mut ui =>
        ui.button("delete", "Delete file")
    }
    ui.dialog("confirm", s.asking, "Delete file?", "This cannot be undone.", "Cancel\nDelete")
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("delete") { s.asking = true }
    if e.chosen("confirm") {
        s.asking = false
        if e.index == 1 { s.deleted = true }
    }
}
```

## Signature

```blood
pub fn Ui.dialog(mut u: Ui, key: str, open: bool, title: str, message: str, buttons: str)
```

| Argument | Meaning |
|---|---|
| `open` | shown while true |
| `buttons` | one per line; **the last is the main one** (accent colour) |

The card is 340 points wide (less on a narrow screen), centred over a dimmed screen.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a button was pressed; its index in `e.index` |
| `e.pressed(key)` | the dimmed area outside the card was pressed |

The dialog does **not** close by itself: set your `open` value to false in `on`. Use `e.pressed(key)` to close it
on a press outside, if you want that.

## Write it last

The dialog is placed over the whole screen. Write it at the end of your view so it draws over everything before
it.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Dialog** on the Feedback page ([Bloodwork › Feedback › Dialog](../bloodwork/palette-feedback.html#dialog)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android. The dim is `#0000008c`.

## Parts

The dim at the id (press), the card at + 1, title + 2, message + 4, button row + 6, button i at
id + 10 + i × 10.

## Limits

- No text field in the dialog. Put fields on a screen of their own ([Screens](g-screens.html)).
- Escape does not close it by itself: bind it with `ui.shortcut("close", "escape")` and close it on
  `e.pressed("close")` (Linux).
- One dialog at a time looks right; two open at once stack.

See also: [Dialogs and overlays](g-overlays.html).
