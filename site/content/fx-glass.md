# Glass

A panel that blurs and tints what is behind it, with a lit rim and a soft shadow.
[Source: src/effects/ui_effects.blood]({{repo}}/tree/main/src/effects/ui_effects.blood),
[draw_effects.blood]({{repo}}/tree/main/src/effects/draw_effects.blood)

```blood
ui.backdrop("wall", "asset:/wallpaper.jpg", cell.Layout { grow: true }) { mut ui =>
    ui.glass("pill", cell.Glass { tint: "#ffffff38", blur: 26.0, rim: 0.8, shadow: 0.45, backdrop: "wall", pill: true },
             cell.Layout { width: 358.0, height: 108.0, pad: 16.0 }) { mut ui =>
        ui.label("On glass")
    }
}
```

`cell.Glass`: `tint` (its alpha is how much), `blur` (points), `radius`, `rim` (0..1 light on the edge), `shadow`
(0..1), `backdrop` (the `Ui.backdrop` key it blurs), `pill`.

**How the blur works.** The host blurs the backdrop picture once (scaled down, three box blurs each way: close to a
Gaussian) and keeps it; each glass panel draws the blurred copy exactly where the sharp picture lies, clipped to its
own rounded corners, then its tint and rim. So a panel can move every frame at no extra cost. This is the same
approach as a wallpaper blurred once under glass on a desktop (smooth's `compose` crate). Only the backdrop picture
is blurred: other components under the glass are not.

**Fallback.** Without a backdrop (or where the host cannot make the blurred copy) the tint is drawn alone and made
more opaque, so text on the glass stays readable.

## Hosts

| Host | |
|---|---|
| Linux GPU | blur, tint, lit rim (Blood ui's glass surface), shadow |
| Web | tint, rim and shadow; the blurred copy is not made in the browser yet (fallback tint). Pictures on the web are drawn over the page's shapes, so a backdrop picture covers what is on it there |
| Android | tint and rounded corners (fallback) |
