# Range slider

Two handles on one track, From and To, for a range such as a price filter. The ends never cross.

See it live in the [Gallery](gallery.html) (Slider).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.range_slider("price", s.lo, s.hi, 0.0, 200.0)
    ui.caption("$$${s.lo} to $$${s.hi}")
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("price") { s.lo = cell.range_lo(e.text); s.hi = cell.range_hi(e.text) }
}
```

(`$$` writes a `$` in a Blood string.)

## Signature

```blood
pub fn Ui.range_slider(mut u: Ui, key: str, lo: f32, hi: f32, min: f32, max: f32)
```

| Argument | Meaning |
|---|---|
| `lo`, `hi` | the range shown |
| `min`, `max` | the ends of the track |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the new range `"lo..hi"` in `e.text`; read it with `cell.range_lo(e.text)` and `cell.range_hi(e.text)` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **RangeSlider** on the Inputs page ([Bloodwork › Inputs › RangeSlider](../bloodwork/palette-inputs.html#rangeslider)). Its properties, events and form fields are there.

## Limits

- No steps (values are not rounded: round them in `on`).
- No labels on the handles; show the values in a caption.
