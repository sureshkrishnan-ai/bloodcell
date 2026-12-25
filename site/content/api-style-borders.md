# Borders and shadow

| Key | Is |
|---|---|
| `borderRadius` | one radius for all corners, points |
| `borderWidth` | one width for all sides, points; it sits inside the frame |
| `borderColor` | the border's colour |
| `boxShadow` | a CSS shadow: only its blur (the third length) is used |

```blood
o.style(id, "borderRadius", "12")
o.style(id, "borderWidth", "1")
o.style(id, "borderColor", "#48484a")
o.style(id, "boxShadow", "0 2px 8px rgba(0,0,0,0.3)")
```

## On each host

| | Linux | Android |
|---|---|---|
| radius | yes | yes (`GradientDrawable`) |
| border | yes | yes (stroke, at least 1 pixel) |
| shadow | a blur with 1 point drop at 25 % black | not drawn |
| picture radius | no | yes |

## Not supported

Per-side widths and colours (`borderTopWidth`), per-corner radii, dashed borders, shadow colour and offset.
