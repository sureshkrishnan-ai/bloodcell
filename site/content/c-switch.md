# Switch

An on/off switch with its caption on the left.

<figure class="shot"><img src="assets/shots/c-switch.webp" width="400" height="104" alt="Switch" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.switch("wifi", "Wi-Fi", s.wifi)
```

```blood
if e.pressed("wifi") { s.wifi = !s.wifi }
```

## Signature

```blood
pub fn Ui.switch(mut u: Ui, key: str, caption: str, on: bool)
```

The row is 32 points tall. The caption takes the room left, so the switch sits at the end of the row. The switch
itself is 40 × 24.

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | the row or the switch is pressed. Flip your bool. |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Switch** on the Inputs page ([Bloodwork › Inputs › Switch](../bloodwork/palette-inputs.html#switch)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Switch } from "nsh/base";

<Switch value={wifi()} onValueChange={setWifi} />
```

## On each host

| Linux | Android |
|---|---|
| a rounded track (accent when on) and a white knob | a real `Switch`: accent knob on a half-strength accent track when on, light knob on grey when off |

## Parts

The row at the id, the caption at id + 3, the `switch` element at id + 1 (prop `checked`).
