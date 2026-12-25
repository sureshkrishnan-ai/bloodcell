# FormOps building blocks

The calls the recipes are made of.

| Function | Writes |
|---|---|
| `FormOps.form(mut o, w: f32, h: f32, bg: str, dark: bool)` | `V 1`, `M dark/light`, element 1 (a `view` of `w` × `h` with `bg`), `R 1` |
| `FormOps.create(mut o, id: u64, tag: str)` | `c id tag` |
| `FormOps.add(mut o, parent: u64, id: u64)` | `a parent id 0`: at the end of `parent` |
| `FormOps.style(mut o, id: u64, key: str, value: str)` | `y id s key value` |
| `FormOps.prop(mut o, id: u64, name: str, value: str)` | `p id name value` |
| `FormOps.text(mut o, parent, id, text, color, size: f32, bold: bool)` | a `text` at id with a `#text` at id + 1, added to `parent` |
| `FormOps.place(mut o, parent, id, tag, x, y, w, h)` | an element at the designer's place or in the flow, added to `parent` |
| `FormOps.quit(mut o)` | `Q 0`: close the window |
| `FormOps.line(mut o, s: str)` | one raw operation line, as written (no escaping) |
| `FormOps.ops(o) -> str` | everything written so far |

Values are escaped for you (`\t`, `\n`, `\\`).

## A screen by hand

```blood
let o = cell.FormOps {}
o.form(300.0, 200.0, "#0a0a0a", true)
o.style(1, "justifyContent", "center")
o.style(1, "alignItems", "center")
o.place(1, 2000, "view", cell.FLOW, cell.FLOW, 160.0, 48.0)
o.style(2000, "backgroundColor", "#dc1f3a")
o.style(2000, "borderRadius", "24")
o.style(2000, "justifyContent", "center")
o.style(2000, "alignItems", "center")
o.prop(2000, "$$press", "1")
o.text(2000, 2001, "Press me", "#ffffff", 16.0, true)
ui.screen(o.ops())
```

In Blood source a literal `$` before a name is written `$$` (`"$$press"`) so it is not read as interpolation.

## Field helpers

| Function | Does |
|---|---|
| `FormOps.field_box(mut o, id, h: f32, size: f32)` | makes an `input` as tall as `h`, its one line centred, no fill |
| `FormOps.step_button(mut o, parent, id, text, h, bg, color, size)` | a square pressable box with centred text (− and + of number and time fields) |
