# Radio button

One choice of a group. Your state keeps which one is on.

<figure class="shot"><img src="assets/shots/c-radio.webp" width="116" height="136" alt="Radio button" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.radio("small", "Small", s.size == 0)
ui.radio("medium", "Medium", s.size == 1)
ui.radio("large", "Large", s.size == 2)
```

```blood
if e.pressed("small") { s.size = 0 }
if e.pressed("medium") { s.size = 1 }
if e.pressed("large") { s.size = 2 }
```

## Signature

```blood
pub fn Ui.radio(mut u: Ui, key: str, caption: str, on: bool)
```

A 28-point row: a 20 × 20 ring (accent with a dot when on), then the caption.

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | the ring or caption is pressed |

`cell.Ui` has no group: keep one value (an index) and give each radio `s.size == n`. Then exactly one is on.

## In Bloodwork

Also on Bloodwork's Tool Palette: **RadioButton** on the Inputs page ([Bloodwork › Inputs › RadioButton](../bloodwork/palette-inputs.html#radiobutton)). Its properties, events and form fields are there.

## In TSX

```tsx
import { RadioGroup } from "nsh/base";

<RadioGroup items={[{ value: "s", label: "Small" }, { value: "m", label: "Medium" }]}
            value={size()} onChange={({ value }) => setSize(value)} />
```

`RadioButton` alone takes `selected` (or `checked`), `onPress`, `label`, `disabled`.

## On each host

| Linux | Android |
|---|---|
| a ring, and a dot in it when on | a real `RadioButton`, scaled into the core's box |

See also: [Segmented](c-segmented.html) for a compact choice.
