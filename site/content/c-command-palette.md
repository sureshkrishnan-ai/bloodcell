# Command palette

A search box over the screen with the commands that match what is typed.

<figure class="shot"><img src="assets/shots/c-command-palette.webp" width="416" height="424" alt="Command palette" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). The palette is open.</figcaption></figure>

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.shortcut("palette", "mod+k")
    …
    ui.command_palette("cmd", s.palette, s.query, "New file\nOpen file\nSave\nSettings")   // last
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("palette") { s.palette = true; s.query = "" }
    if e.changed("cmd") { s.query = e.text.clone() }
    if e.pressed("cmd") { s.palette = false }                  // the dim
    if e.chosen("cmd") { s.palette = false; run(mut s, e.index) }
}
```

## Signature

```blood
pub fn Ui.command_palette(mut u: Ui, key: str, open: bool, query: str, items: str)
```

| Argument | Meaning |
|---|---|
| `open` | shown while true |
| `query` | the text in its search field |
| `items` | the commands, one per line |

The card is 460 points wide (less on a narrow screen) near the top of a dimmed screen. Commands that contain the
query (any case) are listed, 36 points each, up to 8 rows tall before they scroll. The first match is highlighted.

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the query in `e.text` |
| `e.chosen(key)` | a command was pressed; its **line in `items`** in `e.index` (not its place in the filtered list) |
| `e.pressed(key)` | the dim around the card was pressed: close it |

The comment on `Ui.command_palette` in the source says a dim press gives `chosen` with -1; the code sends
`pressed(key)`, as above.

## In Bloodwork

Also on Bloodwork's Tool Palette: **CommandPalette** on the Feedback page ([Bloodwork › Feedback › CommandPalette](../bloodwork/palette-feedback.html#commandpalette)). Its properties, events and form fields are there.

## On each host

Boxes, a field and text: the same on Linux, Windows, macOS, the web and Android. The `mod+k` shortcut works on Linux only.

## Parts

The dim at the id, card + 1, search field + 2 (its input + 3), list + 9, command i at id + 10 + i × 4.

## Limits

- Enter does not run the highlighted command; the arrow keys do not move it. Press a command.
- At most 247 commands.
- The search field does not get the keyboard focus when it opens.
