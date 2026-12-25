# Chip

A small pill that is on or off. Good for filters.

<figure class="shot"><img src="assets/shots/c-chip.webp" width="226" height="66" alt="Chip" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.row(cell.Layout { gap: 6.0 }) { mut ui =>
    ui.chip("vegan", "Vegan", s.vegan)
    ui.chip("spicy", "Spicy", s.spicy)
}
```

```blood
if e.pressed("vegan") { s.vegan = !s.vegan }
```

## Signature

```blood
pub fn Ui.chip(mut u: Ui, key: str, text: str, on: bool)
```

The chip is 30 points tall, fully rounded, with 12 points of padding. On: `accent` fill, `on_accent` text,
semibold. Off: `raised` fill.

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | it is pressed. Flip your bool. |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Chip** on the Basic page ([Bloodwork › Basic › Chip](../bloodwork/palette-basic.html#chip)). Its properties, events and form fields are there.

## In TSX

No Chip component. Build it from a `View` with `onPress` and a `Text`.

## On each host

| Linux | Android |
|---|---|
| a rounded box on the GPU | a layout with a `GradientDrawable` |

## Parts

`FormOps.chip`: the pressable `view` at the id, the `text` at id + 1.
