# Built-in icons

Name an icon with `cell:` and its name. The same 24 × 24 outline paths are drawn on every host.

| Name | Shape | Used by |
|---|---|---|
| `cell:chevron-up` | ^ | |
| `cell:chevron-down` | v | select, menu, tree (open), expander (open) |
| `cell:chevron-left` | ‹ | pagination, calendar |
| `cell:chevron-right` | › | pagination, calendar, breadcrumb, tree (closed), expander (closed) |
| `cell:check` | a tick | steps (done), success alert |
| `cell:close` | × | search |
| `cell:search` | a magnifier | search |
| `cell:plus` | + | |
| `cell:minus` | − | |
| `cell:star` | a star | rating |
| `cell:calendar` | a calendar page | date picker |
| `cell:clock` | a clock | |
| `cell:menu` | three lines | |
| `cell:more` | three dots | menu with no caption |
| `cell:info` | i in a circle | info alert |
| `cell:alert` | ! in a triangle | warning and error alerts |
| `cell:user` | a person | |
| `cell:folder` | a folder | |
| `cell:file` | a page with a folded corner | |

## Using them

```blood
ui.icon("cell:folder", 18.0)                       // Blood
```

```tsx
<Image src="cell:folder" style={{ width: 18, height: 18, tintColor: "#f2f2f2" }} />
```

## Functions

```blood
pub fn builtin_icon(src: str) -> str        // the icon's SVG text, "" when it is not a built-in name
pub fn parse_icon(text: str) -> Icon        // SVG text to path commands
```

`parse_icon` reads `path`, `circle`, `ellipse`, `rect`, `line`, `polyline` and `polygon`, the `viewBox` and
`stroke-width` of the `svg` tag. Icons are stroked, never filled.

## SVG icon files

TSX apps can name SVG files from their assets (`asset:/icons/clock.svg`); the TSX host reads them once. Blood apps
and Android draw only the built-in names.
