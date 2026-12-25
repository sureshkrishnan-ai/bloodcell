# Styling

Every element carries style keys with React Native's names. The core turns them into a [Look](api-look.html) when
they change; layout and the hosts read only the Look.

```
cell.Layout / recipe / TSX style  ──►  style keys (y id s key value)  ──►  Look  ──►  layout, drawing
```

## Who writes styles

| You write | Becomes |
|---|---|
| `cell.Layout { gap: 8.0, pad: 12.0, bg: "#1c1c1e" }` | `gap`, `padding`, `backgroundColor` on the row or column |
| a component call (`ui.primary`) | the recipe's keys: height, padding, fill, radius, text colour, weight |
| `cell.Theme` | the colours recipes use |
| `ui.style(key, value)` | one key on the component written last (after a `col`, `row`, `card` or `scroll`, on that container) |
| `ui.class("...")`, `cell.Layout { cls: "..." }`, TSX `className` | [utility classes](tailwind.html), turned into keys by the core |
| `FormOps.style(id, key, value)` | one key, for screens shown with `Ui.screen` |
| TSX `style={{ … }}` | one key per entry; `hoverStyle`, `activeStyle`, `contentStyle` in their own groups |

## What is read

The core reads a fixed set of keys ([Style keys](api-style.html)). A key it does not know stays in the tree and does
nothing, so a style written for React Native mostly works and the rest is ignored rather than failing.

## Units

Points everywhere: `12` and `12px` are the same. `%` works for sizes. Colours are CSS: hex, `rgb()`, a few names.

## Same look on every host

Because the hosts draw from the Look and the frames, a style means the same on Linux, Windows, macOS, the web and Android, with the few
differences listed in the [platform matrix](p-matrix.html): Android does not draw shadows, hover or pressed fills,
or opacity.

## One key on one component

`cell.Ui` components come with their recipe's look. To change one of them, set a key right after writing it:

```blood
ui.label("Disk almost full")
if s.warn { ui.style("color", "#ff9f0a") }
ui.style("fontSize", "18")
ui.card { mut ui =>
    ui.caption("12.4 GB free of 256 GB")
}
ui.style("borderWidth", "1")
ui.style("borderColor", "#3a3a3c")
ui.style("boxShadow", "0 4px 12px #00000066")
```

A key set this way comes after the recipe's own keys, so it wins. A component made of several elements (a text box,
a table) is styled on its outer box only.

## What the core draws

| Kind | Keys | Notes |
|---|---|---|
| Fill | `backgroundColor` | CSS colours; translucent ones mixed in sRGB |
| Corners | `borderRadius` | one radius for all four corners |
| Border | `borderWidth`, `borderColor` | one width for all four sides |
| Shadow | `boxShadow` | the blur is used; not drawn on Android |
| Opacity | `opacity` | not on Android |
| Text | `color`, `fontSize`, `fontWeight`, `fontFamily: "monospace"`, `textAlign` | see [Fonts](fonts.html) |
| Press feedback | `hoverStyle` / `activeStyle` (`hover:` / `active:` classes) | background colour only; Linux and web |
| Visibility | `display: "none"`, prop `visible` | |

## Not yet

- Gradients (`backgroundImage: linear-gradient(...)` is read as a plain fill).
- Per-corner radii and per-side borders.
- Transforms (`translate`, `scale`, `rotate`), filters, blur and blending.
- Transitions and keyframe animations; see [Animation](animation.html) for what moves today.
- Outlines and focus rings you style yourself.
