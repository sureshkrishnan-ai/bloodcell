# Toggle button

A button that stays down while it is on.

<figure class="shot"><img src="assets/shots/c-toggle.webp" width="195" height="72" alt="Toggle button" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.toggle("pin", "Pinned", s.pinned)
```

```blood
if e.pressed("pin") { s.pinned = !s.pinned }
```

## Signature

```blood
pub fn Ui.toggle(mut u: Ui, key: str, caption: str, on: bool)
```

| Argument | Meaning |
|---|---|
| `on` | down (accent fill, `on_accent` text, semibold) or up (`raised` fill) |

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | it is pressed. Flip your bool. |

The toggle does not change itself: it shows `on` as you pass it.

## In Bloodwork

Also on Bloodwork's Tool Palette: **ToggleButton** on the Basic page ([Bloodwork › Basic › ToggleButton](../bloodwork/palette-basic.html#togglebutton)). Its properties, events and form fields are there.

## In TSX

```tsx
import { ToggleButton } from "nsh/base";

<ToggleButton title="Pinned" value={pinned()} onValueChange={setPinned} />
```

## On each host

| Linux | Android |
|---|---|
| a button drawn in the up or down colour | a layout with a coloured background |

## Parts

`FormOps.toggle` is `FormOps.button` plus a `checked` prop (`"true"` or `"false"`).

See also: [Chip](c-chip.html), [Switch](c-switch.html).
