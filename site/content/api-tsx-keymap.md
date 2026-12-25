# Keyboard

## keymap

```tsx
import { keymap } from "nsh";

keymap.bind("mod+s", () => save());
keymap.bind({ "mod+z": undo, "mod+shift+z": redo });
keymap.bind("escape", close, { when: "notEditing" });
```

| Call | Does |
|---|---|
| `keymap.bind(keys, handler, opts)` | binds one key, or an object of keys; returns a function that unbinds. Unbound when the owner goes. |
| `keymap.label(keys)` | a label to show (`"Ctrl+S"`) |

Key names: modifiers `mod` (also written `ctrl` or `cmd`), `alt`, `shift`, then the key (`s`, `escape` or `esc`,
`enter`, `backspace`, `delete`, `tab`, `f1` … `f24`). `when: "notEditing"` skips the binding while a text field has
focus.

The runtime sends the bound keys to the host as operation `K`.

## Keyboard

| Call | Does |
|---|---|
| `Keyboard.dismiss()` | asks the host to take the focus away from text fields |

## Status

- Both Linux hosts (QuickJS and blood-js) bind the `K` keys to the window, so bindings fire.
- Blood apps bind keys with [Ui.shortcut](api-shortcuts-timers.html).
- Not on Android.
