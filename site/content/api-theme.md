# cell.Theme

The colours `cell.Ui` components use.

```blood
pub struct Theme {
    bg: str = "#0a0a0a"
    fg: str = "#f2f2f2"
    muted: str = "#a2a2a2"
    field: str = "#1c1c1e"
    raised: str = "#2c2c2e"
    accent: str = "#dc1f3a"
    on_accent: str = "#ffffff"
    dark: bool = true
}

pub fn Theme.dark() -> Theme
pub fn Theme.light() -> Theme
```

| Field | Used for | Dark | Light |
|---|---|---|---|
| `bg` | the screen | `#0a0a0a` | `#f7f7f8` |
| `fg` | text, icons | `#f2f2f2` | `#1c1c1e` |
| `muted` | captions, hints, inactive tabs | `#a2a2a2` | `#6e6e73` |
| `field` | text fields, lists, select | `#1c1c1e` | `#ffffff` |
| `raised` | buttons, cards, track of progress, lines | `#2c2c2e` | `#e8e8ea` |
| `accent` | primary buttons, chosen items, toggles on | `#dc1f3a` | `#dc1f3a` |
| `on_accent` | text on the accent | `#ffffff` | `#ffffff` |
| `dark` | tells the host the scheme (operation `M`) | `true` | `false` |

## Using a theme

```blood
cell.run_themed("App", 400.0, 300.0, cell.Theme.light(), App {})
```

Your own colours:

```blood
let t = cell.Theme { accent: "#0a84ff" }                 // dark, with a blue accent
let l = cell.Theme.light()
l.accent = "#30d158"
```

The theme is fixed for the run. See [Theming](g-theming.html).

## Colours the theme does not change

Some recipes use fixed colours: rating stars (`#ffcc00`), alert kinds, the toast, the dims of dialog, sheet and
command palette, the chart palette and the grey borders of combobox and colour picker. In `cell.Ui` the select, menu
and date picker take their borders and highlight from the theme.
