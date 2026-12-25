# Palette from a picture

The accent a picture suggests (the hue covering most of it, weighted toward colours that read as colours) and the
light and dark colour sets built around it.
[Source: src/effects/palette.blood]({{repo}}/tree/main/src/effects/palette.blood)

```blood
let p = cell.palette_of_file("/home/me/Pictures/wallpaper.jpg", false) ?? cell.Palette.new(false, cell.Rgbf.parse("#007aff"), 0.7)
cell.run_themed("App", 420.0, 700.0, p.theme(), App {})
```

`cell.accent_of(rgba, step)` (`.None` for a grey picture), `cell.vivid(c)` (the hue made usable as an accent),
`cell.Palette.new(dark, accent, strength)` with `text dim faint card track raised line accent on_accent tint tint2
solid rim good warn bad`, and `Palette.theme()` for a `cell.Theme`. Pure Blood: every host.

Ported from [smooth](https://github.com/fursonek/smooth)'s `shapes` crate (MIT OR Apache-2.0).
