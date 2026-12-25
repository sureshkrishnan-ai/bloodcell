# Desktop menus

The desktop module (`nsh/desktop`): the app's window and its menus. On Linux the application menu is drawn inside
the window, as a bar along the top.

## Menu

```tsx
import { Menu } from "nsh/desktop";

Menu.setApplicationMenu([
  { label: "File", submenu: [
    { label: "Open…", shortcut: "mod+o", onSelect: open },
    { type: "separator" },
    { role: "quit" },
  ] },
  { label: "View", submenu: [
    { label: "Dark", checked: dark(), onSelect: toggleDark },
  ] },
]);
```

| Item field | Is |
|---|---|
| `label` | the text |
| `onSelect` | runs when it is picked |
| `shortcut` | shown at the end (`keymap.label`) |
| `checked` | a ✓ before the text |
| `enabled: false` | drawn grey |
| `type: "separator"` | a line |
| `role: "quit"` | "Quit"; picking it closes the app |

`Menu.popup(items, { x, y })` stores the request and returns a Promise, but nothing draws pop-up menus yet, so the
Promise does not settle.

The bar is 27 points tall; `windowSize()` gives the room under it.

## Window

| Call | Does |
|---|---|
| `Window.get(name).set(o)` | asks the host to change the window |
| `Window.get(name).setBounds({ size })` | asks for a new size |
| `Window.get(name).close()` | asks to close it |
| `Window.open()` | not supported: one window only |

## Phone module

`BackHandler.on()` and `BackHandler.exit()` from `nsh/mobile` do nothing on Linux.

## Limits

- Items with a `submenu` inside a submenu are not shown as sub-menus.
- Shortcuts shown in the menu do not bind keys by themselves: bind them with [keymap](api-tsx-keymap.html).
