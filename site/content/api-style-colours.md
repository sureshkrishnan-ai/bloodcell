# Colour keys

| Key | Is |
|---|---|
| `backgroundColor` | the fill |
| `backgroundImage` | used as the fill when there is no `backgroundColor`: a gradient's first colour |
| `color` | text colour; for icons, the tint when there is no `tintColor` |
| `tintColor` | icons, check boxes, switches, radios, sliders, progress bars, spinners |
| `opacity` | 0 … 1, the whole element |

## Colour values

| Form | Example |
|---|---|
| `#rgb`, `#rgba` | `#f00`, `#f008` |
| `#rrggbb`, `#rrggbbaa` | `#dc1f3a`, `#0000008c` |
| `rgb()`, `rgba()` | `rgb(220, 31, 58)`, `rgba(0,0,0,0.5)`, `rgb(0 0 0 / 0.5)` |
| names | `transparent`, `white`, `black` |
| gradients | `linear-gradient(#111, #333)`: the first colour |

`none` or an unknown value is no colour.

## Translucent colours

On Linux a translucent colour is mixed over what is under it in sRGB, as browsers do.

## On Android

The Mounter reads `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()` / `rgba()` with commas, and the colour names
Android knows. `rgb(0 0 0 / 0.5)` with spaces is not read on Android: use commas.

## Widgets and colours

| Widget | `tintColor` | `backgroundColor` | `color` |
|---|---|---|---|
| check box, radio | the box when on | | the tick |
| switch | the track when on | the track when off | the knob |
| slider | the filled part | the track | the thumb |
| progress | the fill | the track | |
