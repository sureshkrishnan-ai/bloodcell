# Shortcuts and timers

Two `cell.Ui` calls that ask the host for events that are not presses.

## Ui.shortcut

```blood
pub fn Ui.shortcut(mut u: Ui, name: str, combo: str)
```

Binds a key combination while this screen is shown. The event is a press with `name` as its key:

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.shortcut("save", "mod+s")
    ui.shortcut("close", "escape")
    …
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("save") { save(mut s) }
    if e.pressed("close") { s.dialog = false }
}
```

| Combo | Is |
|---|---|
| `mod+…` | Ctrl (Cmd on a Mac) |
| `shift+…`, `alt+…` | Shift, Alt |
| `escape`, `enter` (or `return`), `backspace`, `delete`, `tab` | those keys |
| `f1` … `f24` | function keys |
| `a`, `k`, `1` | a single key |

Write modifiers first: `"mod+shift+p"`. A shortcut can share its name with a button, so the key and the button
do the same thing.

The screen's shortcuts go to the host as one `K` operation at the end of the screen (`Ui.finish`, called by
`cell.run`). Shortcuts are bound per screen: a shortcut not written on this screen does not fire.

## Ui.every

```blood
pub fn Ui.every(mut u: Ui, ms: u64)
pub fn Event.ticked(e: Event) -> bool
```

Asks for a tick every `ms` milliseconds while this screen is shown:

```blood
fn view(s: Self, mut ui: cell.Ui) {
    if s.running { ui.every(1000) }
    ui.title("${s.seconds} s")
}
fn on(mut s: Self, e: cell.Event) {
    if e.ticked() { s.seconds = s.seconds + 1 }
}
```

- One timer per screen; the last `every` written wins. Leave it out to stop the ticks.
- The next tick is asked for after each one arrives, so a slow `on` makes ticks later rather than piling up.
- A tick is an event like any other: `view` runs after it and only changes are applied.

## Where they work

| | Linux (`cell.run`) | Android |
|---|---|---|
| `Ui.shortcut` | yes | not yet (the Mounter ignores `K`) |
| `Ui.every` | yes | not yet (no tick events) |

TSX apps use `keymap.bind` and `setInterval` instead ([Keyboard](api-tsx-keymap.html)).
