# FormOps recipes

Every component recipe. All take `mut o: FormOps` first; `at` below stands for
`parent: u64, id: u64, x: f32, y: f32, w: f32, h: f32` ([placing](api-formops.html)). Colours are CSS strings, sizes
`f32`.

## Basic (`src/forms/form.blood`)

| Recipe | Arguments after `at` |
|---|---|
| `label` | `text, color, size, bold: bool, align` (`"left"`, `"center"`, `"right"`) |
| `button` | `text, bg, color, size, bold: bool, radius` |
| `panel` | `bg, radius, border, press: bool` |
| `divider` | `color` |
| `badge` | `text, bg, color` |
| `input` | `value, placeholder, bg, color, size` |
| `number_input` | `value: str, bg, color, size` |
| `check` | `caption, on: bool, switch: bool, accent, color, size` |
| `radio` | `caption, on: bool, accent, color, size` |
| `slider` | `value, lo, hi, accent` |
| `segmented` | `items, selected: i64, bg, on_bg, color, size` |
| `select` | `items, selected: i64, open: bool, bg, color, size` |
| `tabs` | `items, selected: i64, accent, color, muted, line, size` |
| `list` | `items, selected: i64, bg, on_bg, color, size` |
| `toggle` | `caption, on: bool, bg, accent, color, on_color, size, radius` |
| `progress` | `value, color, track` |

## More (`src/forms/more.blood`)

| Recipe | Arguments |
|---|---|
| `icon` | `parent, id, src, size, tint` (no position: always in the flow) |
| `picture` | `at, src, fit, radius` |
| `text_area` | `at, value, placeholder, bg, color, size` |
| `password` | `at, value, placeholder, bg, color, size` |
| `search` | `at, value, placeholder, bg, color, muted, size` |
| `link` | `at, text, color, size` |
| `dialog` | `id, w, open: bool, title, message, buttons, bg, color, muted, raised, accent, on_accent, size` (always on the form) |
| `toast` | `id, text, shown: bool, bg, color, size` (always on the form) |
| `tooltip` | `at, text, shown: bool, bg, color` |
| `menu` | `at, caption, items, open: bool, bg, color, size` |
| `table` | `at, columns, rows, selected: i64, bg, head_bg, sel_bg, color, muted, size` |
| `tree` | `at, items, expanded, selected: i64, bg, sel_bg, color, muted, size` |
| `bar_chart` | `at, values, labels, color, muted, size` |
| `pagination` | `at, pages: i64, current: i64, bg, on_bg, color, on_color, size` |
| `calendar` | `at, value, month, bg, color, muted, accent, on_accent, size` |
| `date_picker` | `at, value, month, open: bool, placeholder, bg, color, muted, accent, on_accent, size` |
| `time_field` | `at, value, bg, color, size` |
| `avatar` | `at, name, bg, color` |
| `chip` | `at, text, on: bool, bg, on_bg, color, on_color, size` |
| `alert` | `at, kind, title, message, color, size` |
| `rating` | `at, value: i64, count: i64, accent, muted, size` |
| `breadcrumb` | `at, items, color, muted, size` |
| `steps` | `at, items, current: i64, accent, on_accent, muted, color, size` |
| `spinner` | `at, color` |

## Batch 2 (`src/forms/more2.blood`)

| Recipe | Arguments |
|---|---|
| `line_chart` | `at, series, labels, colors, grid, muted, size` |
| `donut_chart` | `at, values, labels, colors, color, muted, size` |
| `accordion` | `at, items, open: i64, bg, line, color, muted, size` |
| `toggle_group` | `at, items, selected, bg, on_bg, color, on_color, size` |
| `toolbar` | `at, items, bg, line, color, size` |
| `nav_bar` | `at, title, back, actions, bg, line, color, accent, size` |
| `popover` | `at, open: bool, title, text, bg, border, color, muted, size` |
| `sheet` | `id, open: bool, title, text, buttons, bg, color, muted, raised, accent, on_accent, size` (always on the form) |
| `command_palette` | `id, w, open: bool, query, items, bg, field, color, muted, accent, size` (always on the form) |
| `combobox` | `at, value, items, open: bool, placeholder, bg, color, muted, size` |
| `color_picker` | `at, value, bg, field, color, size` |
| `otp` | `at, value, length: i64, bg, border, color, size` |
| `carousel` | `at, items, index: i64, accent, muted` |
| `web_view` | `at, url, bg, muted` |
| `video` | `at, src, bg, muted` |
| `markdown` | `at, text, color, muted, code_bg, accent, size` |
| `diff_view` | `at, old, new, bg, color, muted, size` |
| `stat` | `at, caption, value, change, bg, color, muted` |
| `timeline` | `at, items, accent, line, color, muted, size` |
| `empty_state` | `at, icon, title, text, button, color, muted, accent, on_accent` |
| `skeleton` | `at, lines: i64, bg` |
| `kbd` | `at, text, bg, border, color` |
| `avatar_group` | `at, names, limit: i64, ring, color` |

## Example

```blood
let o = cell.FormOps {}
o.form(320.0, 200.0, "#0a0a0a", true)
o.label(1, 2000, 20.0, 20.0, 280.0, 24.0, "Volume", "#f2f2f2", 14.0, false, "left")
o.slider(1, 3000, 20.0, 50.0, 280.0, 28.0, 0.4, 0.0, 1.0, "#dc1f3a")
o.alert(1, 4000, 20.0, 100.0, 280.0, -1.0, "info", "Tip", "Drag to change it")
```

Each component page says which parts press or edit: see [Part ids](api-formops-parts.html).
