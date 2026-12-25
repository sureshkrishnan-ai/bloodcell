# Position keys

| Key | Values |
|---|---|
| `position` | `absolute`; anything else is in the flow |
| `left`, `top`, `right`, `bottom` | points from the parent's border box edges |
| `display` | `none`: not shown, takes no space |

The prop `visible` = `false` does the same as `display: none`.

## Absolute elements

- Taken out of the flow: they take no room from their siblings.
- Placed inside the parent's **border box** (inside its border, ignoring its padding).
- With both `left` and `right` (and no `width`) they stretch between them; the same for `top` and `bottom`.
- With neither, they sit at the start of the parent's content box.
- Drawn **after** the other children, so over them.

```blood
// a dot in the top right corner of a 40 × 40 box
o.place(1, 2000, "view", cell.FLOW, cell.FLOW, 40.0, 40.0)
o.create(2001, "view")
o.style(2001, "position", "absolute")
o.style(2001, "top", "2")
o.style(2001, "right", "2")
o.style(2001, "width", "8")
o.style(2001, "height", "8")
o.style(2001, "borderRadius", "4")
o.style(2001, "backgroundColor", "#ff453a")
o.add(2000, 2001)
```

Designer forms place every control this way (`FormOps.place` with an `x`).

## Not supported

`zIndex` (later elements draw over earlier ones), `position: relative` offsets, `fixed`.
