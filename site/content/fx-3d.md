# 3D tilt

A card that tilts toward the pointer: its face drawn in perspective, lit by how near each part comes, with a glare
under the pointer; what is on it moves with the face (parallax). Springs bring it back flat.
[Source: src/effects/ui_effects.blood]({{repo}}/tree/main/src/effects/ui_effects.blood),
[draw_effects.blood]({{repo}}/tree/main/src/effects/draw_effects.blood)

```blood
ui.tilt("card", 12.0, cell.Layout { width: 340.0, height: 214.0, radius: 20.0, bg: "#1f2023", pad: 22.0 }) { mut ui =>
    ui.text("$1,250.00", 34.0, "#ffffff", true)
}
```

`ui.tilt(key, max_deg, layout, body)` follows the pointer by itself (a hover pointer area plus two springs).
`ui.tilt_at(key, rx, ry, glare, gx, gy, layout, body)` takes the angles from you (a card turned by a drag).

The face is a rounded outline turned about X and Y and projected (900 points away), filled as a fan of triangles
with per-corner light, a shadow fan under it and a glare fan from the pointer. The content is moved, not warped (it
is drawn flat, shifted with the tilt).

| Host | |
|---|---|
| Linux GPU | yes |
| Web | yes (triangles are drawn by the page's host) |
| Android | a flat card |
