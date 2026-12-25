# Sheet

A panel that comes up from the bottom of the screen over a dimmed background, with a title, text and buttons.

<figure class="shot"><img src="assets/shots/c-sheet.webp" width="420" height="219" alt="Sheet" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). The sheet is open.</figcaption></figure>

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { pad: 20.0 }) { mut ui => ui.button("share", "Share") }
    ui.sheet("sheet", s.sheet, "Share", "Send this order to a friend.", "Cancel\nShare")   // last
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("share") { s.sheet = true }
    if e.chosen("sheet") {
        s.sheet = false
        if e.index == 1 { send(mut s) }
    }
}
```

## Signature

```blood
pub fn Ui.sheet(mut u: Ui, key: str, open: bool, title: str, text: str, buttons: str)
```

| Argument | Meaning |
|---|---|
| `open` | shown while true |
| `buttons` | one per line, full width, 44 points tall; **the last is the main one** (accent colour) |

The panel has a grabber bar at the top, a large semibold title and the text in `Theme.muted`.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a button: its index in `e.index`; `-1` when the dim above the panel was pressed |

The sheet does not close itself: set `open` to false in `on`.

## Write it last

Like a [dialog](c-dialog.html), the sheet covers the whole screen. Write it at the end of your view.

## In Bloodwork

Also on Bloodwork's Tool Palette: **BottomSheet** on the Feedback page ([Bloodwork › Feedback › BottomSheet](../bloodwork/palette-feedback.html#bottomsheet)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android. The dim is `#0000008c`.

## Parts

The dim at id + 1, the panel at + 2, the grabber + 3, title + 4, text + 6, button i at id + 10 + i × 10.

## Limits

- It does not slide in: it appears.
- No dragging it down to close.
- Empty button lines are skipped, but still count in the index.
