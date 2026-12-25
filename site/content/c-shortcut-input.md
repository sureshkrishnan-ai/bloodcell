# Shortcut input

A field that records a key combination: click it and press the keys. For settings screens where people choose
their own shortcuts.

See it live in the [Gallery](gallery.html) (ShortcutInput).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { gap: 8.0, pad: 16.0, width: 240.0 }) { mut ui =>
        ui.caption("Command palette")
        ui.shortcut_input("combo", s.combo, "Press keys")
    }
    if s.combo != "" { ui.shortcut("palette", s.combo) }
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("combo") { s.combo = e.text.clone() }
}
```

The recorded combination binds the shortcut right away: [`ui.shortcut`](api-shortcuts-timers.html) takes the same
text.

## Signature

```blood
pub fn Ui.shortcut_input(mut u: Ui, key: str, value: str, placeholder: str)
```

| Argument | Meaning |
|---|---|
| `value` | the combination, as `Ui.shortcut` takes it: `"mod+shift+k"` (`mod` is Ctrl, or ⌘ on macOS) |

The field shows it as key caps (`Ctrl` `Shift` `K`).

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the new combination in `e.text`; `""` when Backspace alone cleared it |

## On each host

Linux and the web: every key with its modifiers while the field has the keyboard. Android: a hardware keyboard, or
the last character typed on the screen keyboard.

## In Bloodwork

Also on Bloodwork's Tool Palette: **HotKey** on the Inputs page ([Bloodwork › Inputs › HotKey](../bloodwork/palette-inputs.html#hotkey)). Its properties, events and form fields are there.

## Limits

- Single combinations only, no sequences (`Ctrl+K Ctrl+S`).
- It does not warn about combinations another shortcut already uses: check that in `on`.
