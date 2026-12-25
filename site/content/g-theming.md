# Theming

## Dark or light

Bloodcell's default is dark. Pick light at start:

```blood
cell.run_themed("Notes", 400.0, 600.0, cell.Theme.light(), Notes {})
```

The theme sets the screen's background, the text colours, field and button fills and the accent
([cell.Theme](api-theme.html)). It also tells the host the scheme (operation `M`), which Linux uses for the window
behind the screen.

## Your own colours

Start from a theme and change what you need:

```blood
let t = cell.Theme.light()
t.accent = "#0a84ff"
cell.run_themed("Notes", 400.0, 600.0, t, Notes {})
```

Or write every field:

```blood
let sand = cell.Theme { bg: "#f4efe6", fg: "#2b2620", muted: "#7a6f60", field: "#fffaf2",
                       raised: "#e6dccb", accent: "#b5562d", on_accent: "#ffffff", dark: false }
```

## Following the desktop

Blood apps choose the theme in `main`. To follow the desktop, read the setting yourself (for example the
`CELL_SCHEME` environment variable, which TSX apps also use) and pick:

```blood
let dark = (std.os.env("CELL_SCHEME") ?? "dark") != "light"
cell.run_themed("App", 400.0, 300.0, if dark { cell.Theme.dark() } else { cell.Theme.light() }, App {})
```

Reading the environment uses Blood's `std.sys.Env` capability, so `main` provides it as well.

## Switching while running

The theme is fixed for a run of `cell.run_themed`. A light/dark switch inside the app is **later**. Today you can
colour your own containers from state (`cell.Layout { bg: if s.dark { "#1c1c1e" } else { "#ffffff" } }`), but the
components keep the theme's colours.

## Fixed colours

A few recipes do not follow the theme: the rating stars, alert kinds, the toast, the dims of dialog, sheet and
command palette, the chart palette, and the grey borders of combobox and colour picker. They are chosen to read on
both schemes.

## Designer forms

A form's colour comes from its `color` property. Text and fields switch to dark or light by how dark that colour
is; each control's colours are properties in the Object Inspector.

## TSX

TSX apps read `colorScheme()` and pick their own colours; the base components switch with it.
