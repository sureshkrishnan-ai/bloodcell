# Title bar

A window's title bar drawn inside the app: an icon, the title, and minimise, maximise and close buttons. For apps
that draw their own window frame, and for showing a window inside a page.

See it live in the [Gallery](gallery.html) (TitleBar).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.title_bar("win", "cell:file", "trip.md — Notes")
    ui.col(cell.Layout { pad: 16.0 }) { mut ui => ui.caption(s.said) }
}
fn on(mut s: Self, e: cell.Event) {
    if e.chosen("win") {
        if e.index == 2 { s.said = "Closing" } else { s.said = if e.index == 0 { "Minimise" } else { "Maximise" } }
    }
}
```

## Signature

```blood
pub fn Ui.title_bar(mut u: Ui, key: str, icon: str, title: str)
```

| Argument | Meaning |
|---|---|
| `icon` | a [built-in icon](api-icons.html) (`"cell:file"`) or `""` none |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a window button: `e.index` 0 minimise, 1 maximise, 2 close |

## In Bloodwork

Also on Bloodwork's Tool Palette: **TitleBar** on the Menus page ([Bloodwork › Menus › TitleBar](../bloodwork/palette-menus.html#titlebar)). Its properties, events and form fields are there.

## Limits

- It is drawn only: the buttons do not act on the real window, and dragging the bar does not move it. Close
  with [`ui.quit()`](api-ui-screen.html); minimise and maximise have no call yet.
- The real window keeps the desktop's own title bar on Linux (no frameless windows yet).
