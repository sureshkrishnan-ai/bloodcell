# Slider

Drag to pick a value between two ends.

<figure class="shot"><img src="assets/shots/c-slider.webp" width="390" height="83" alt="Slider" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.slider("volume", s.volume, 0.0, 1.0)
```

```blood
if e.changed("volume") { s.volume = (std.num.parse_f64(e.text) ?? s.volume.to_f64()).to_f32() }
```

## Signature

```blood
pub fn Ui.slider(mut u: Ui, key: str, value: f32, lo: f32, hi: f32)
```

| Argument | Meaning |
|---|---|
| `value` | where the thumb is |
| `lo`, `hi` | the left and right ends |

The slider is 28 points tall and as wide as its column.

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | while it moves; the new value as text in `e.text` (`"0.42"`) |

The value is not rounded. Round it in `on` if you want steps.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Slider** on the Inputs page ([Bloodwork › Inputs › Slider](../bloodwork/palette-inputs.html#slider)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Slider } from "nsh/base";

<Slider value={volume()} min={0} max={1} step={0.1} onValueChange={setVolume} />
```

`step` rounds in TSX.

## On each host

| Linux | Android |
|---|---|
| a 4-point track filled to a 20-point thumb; drag or tap anywhere on it | a `SeekBar` with 1000 steps, tinted with the accent |

## Parts

The box at the id, the `slider` element at id + 1 with props `value`, `min`, `max`. Moves report id + 1.

See also: [Progress](c-progress.html).
