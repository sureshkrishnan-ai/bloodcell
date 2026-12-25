# Colour picker

A colour: a preview square, its code in a field, and a grid of 18 swatches.

<figure class="shot"><img src="assets/shots/c-color-picker.webp" width="400" height="170" alt="Colour picker" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.color_picker("colour", s.colour)        // "#0a84ff"
```

```blood
if e.changed("colour") { s.colour = e.text.clone() }
```

## Signature

```blood
pub fn Ui.color_picker(mut u: Ui, key: str, value: str)
```

| Argument | Meaning |
|---|---|
| `value` | `"#rrggbb"` |

The chosen swatch (same code, any case) has a 3-point border.

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | a swatch was pressed, or the code typed; the colour in `e.text` |

Typed codes are not checked. Keep the last good one if `cell.css_colour(e.text)` gives none.

## Swatches

`cell.swatch(i)` gives swatch i (0 … 17): `#ff453a`, `#ff9f0a`, `#ffd60a`, `#30d158`, `#64d2ff`, `#0a84ff`,
`#5e5ce6`, `#bf5af2`, `#ff375f`, `#ac8e68`, `#8e8e93`, `#ffffff`, `#dc1f3a`, `#1c1c1e`, `#2c6e49`, `#004e89`,
`#f4a261`, `#6d597a`.

## In Bloodwork

Also on Bloodwork's Tool Palette: **ColorPicker** on the Inputs page ([Bloodwork › Inputs › ColorPicker](../bloodwork/palette-inputs.html#colorpicker)). Its properties, events and form fields are there.

## On each host

Boxes and a field: the same on Linux, Windows, macOS, the web and Android.

## Parts

Preview at id + 2, the code field at + 3 (edits), swatch i at id + 10 + i × 4.

## Limits

- No hue wheel, sliders or transparency: the swatches or a typed code.
