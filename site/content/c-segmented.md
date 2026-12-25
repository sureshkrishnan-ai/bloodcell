# Segmented

One choice of a few, side by side, in one rounded track.

<figure class="shot"><img src="assets/shots/c-segmented.webp" width="400" height="68" alt="Segmented" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.segmented("view", "Day\nWeek\nMonth", s.view)
```

```blood
if e.chosen("view") { s.view = e.index }
```

## Signature

```blood
pub fn Ui.segmented(mut u: Ui, key: str, items: str, selected: i64)
```

| Argument | Meaning |
|---|---|
| `items` | one per line; `icon:Text` shows `Text` |
| `selected` | the index that is on (from 0) |

32 points tall; every item takes an equal share of the width.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the item's index in `e.index` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Segmented** on the Inputs page ([Bloodwork › Inputs › Segmented](../bloodwork/palette-inputs.html#segmented)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| a rounded row; the chosen item filled and semibold | a horizontal layout of clickable layouts |

## Parts

Item i is the pressable `view` at id + 10 + i × 10, its text at + 1.

## Limits

- Long item text does not shrink or wrap; keep the items short.
