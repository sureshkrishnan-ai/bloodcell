# Fonts

## What there is

Text is drawn with each host's font, and the core lays text out with a width table measured from that font
([Text measuring](text-measuring.html)), so line breaks match what is drawn.

| Host | Font |
|---|---|
| Linux, Windows, macOS, web (GPU host) | Blood ui's built-in sans and monospace faces |
| Android | the system font (Roboto), and `monospace` |

## Styles that pick a face

| Key | Values | Classes |
|---|---|---|
| `fontSize` | points (default 14) | `text-xs` … `text-5xl`, `text-[18]` |
| `fontWeight` | `normal`, `bold`, `100` … `900` (shown as regular, medium 500, semibold 600, bold 700+) | `font-normal`, `font-medium`, `font-semibold`, `font-bold` |
| `fontFamily` | `monospace`; anything else is the default face | `font-mono` |

```blood
ui.label("Total")
ui.class("text-xl font-semibold")
ui.label("4.12.0-rc1")
ui.style("fontFamily", "monospace")
```

## Not yet

- Shipping your own font file, registering fonts while the app runs, fallback lists.
- Italic faces and font features (tabular numbers, ligatures).
- A default font for the whole app other than the host's.
- Emoji in colour on the GPU host (they show as their outline glyph, if any).

When fonts arrive, the width table will be measured per font, so layout stays exact.
