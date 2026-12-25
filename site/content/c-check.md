# Check box

A box with a tick and a caption beside it.

<figure class="shot"><img src="assets/shots/c-check.webp" width="111" height="96" alt="Check box" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.check("sound", "Sound", s.sound)
```

```blood
if e.pressed("sound") { s.sound = !s.sound }
```

## Signature

```blood
pub fn Ui.check(mut u: Ui, key: str, caption: str, on: bool)
```

The row is 28 points tall: the box (20 × 20, tinted `Theme.accent`), then the caption with 10 points between.

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | the box or its caption is pressed. Flip your bool. |

## In Bloodwork

Also on Bloodwork's Tool Palette: **CheckBox** on the Inputs page ([Bloodwork › Inputs › CheckBox](../bloodwork/palette-inputs.html#checkbox)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Checkbox } from "nsh/base";

<Checkbox checked={sound()} onChange={({ value }) => setSound(value)} />
```

Also `value` for `checked`, `onValueChange(on)`, `disabled`.

## On each host

| Linux | Android |
|---|---|
| a rounded box, filled with the accent and a ✓ when on | a real `CheckBox`, scaled into the core's box |

## Parts

`FormOps.check`: the row at the id (pressable), the `checkbox` element at id + 1 (pressable, prop `checked`), the
caption at id + 3. Both presses report as the control.

See also: [Switch](c-switch.html), [Radio](c-radio.html).
