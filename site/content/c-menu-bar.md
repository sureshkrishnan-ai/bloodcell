# Menu bar

A window's menu bar: File, Edit, View, Help, with items, separators, disabled items, shortcuts shown on the right,
and sub-menus.

See it live in the [Gallery](gallery.html) (MenuBar).

```blood
const MENUS: str = "File\n  New\tCtrl+N\n  Open…\tCtrl+O\n  Recent\n    notes.txt\n    plan.md\n  -\n  Quit\tCtrl+Q\nEdit\n  Undo\tCtrl+Z\n  ~Redo\n  -\n  Copy\tCtrl+C\n  Paste\tCtrl+V\nHelp\n  About"

fn view(s: Self, mut ui: cell.Ui) {
    ui.menu_bar("menu", MENUS, 0.0)
    ui.col(cell.Layout { pad: 16.0 }) { mut ui => ui.caption(s.said) }
}
fn on(mut s: Self, e: cell.Event) {
    if e.chosen("menu") { s.said = e.text.clone() }   // "File/Recent/notes.txt"
}
```

## Signature

```blood
pub fn Ui.menu_bar(mut u: Ui, key: str, menus: str, y: f32)
```

| In `menus` | Is |
|---|---|
| a line without indent | a top-level menu |
| two spaces in | an item of it; four spaces: an item of a sub-menu |
| `-` | a separator |
| `~Text` | a disabled item |
| `Text\tCtrl+S` | an item with its shortcut shown |

`y` is how far from the top of the screen the bar is (where you write it); open menus are drawn over everything
else at that height. The `Ui` remembers which menu is open.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | an item: its line in `e.index`, its path in `e.text` (`"File/Recent/notes.txt"`) |

## Shortcuts

The shortcut text is only shown. Bind the keys too with [`ui.shortcut`](api-shortcuts-timers.html):
`ui.shortcut("new", "mod+n")`.

## In Bloodwork

Also on Bloodwork's Tool Palette: **MainMenu** on the Basic page ([Bloodwork › Basic › MainMenu](../bloodwork/palette-basic.html#mainmenu)); **MainMenu** on the Menus page ([Bloodwork › Menus › MainMenu](../bloodwork/palette-menus.html#mainmenu)). Their properties, events and form fields are there.

## Limits

- Drawn in the window on every desktop; it is not the macOS global menu bar.
- No check marks or radio items; no keyboard navigation through the menus (Alt, arrows).
