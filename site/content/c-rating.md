# Rating

Stars: some filled, the rest grey.

<figure class="shot"><img src="assets/shots/c-rating.webp" width="164" height="51" alt="Rating" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.rating("stars", s.stars, 5)
```

```blood
if e.chosen("stars") { s.stars = e.index }
```

## Signature

```blood
pub fn Ui.rating(mut u: Ui, key: str, value: i64, count: i64)
```

| Argument | Meaning |
|---|---|
| `value` | how many stars are filled |
| `count` | how many stars (up to 20) |

Stars are 20 points, filled in `#ffcc00`, the rest in `Theme.muted`.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the stars picked, **1 … count**, in `e.index` (not an index from 0) |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Rating** on the Inputs page ([Bloodwork › Inputs › Rating](../bloodwork/palette-inputs.html#rating)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| star outlines stroked on the GPU | `IconView` stars |

## Parts

Star i is the pressable `view` at id + 10 + i × 10, its icon at + 1.

## Limits

- Stars are outlines in the fill colour, not solid stars.
- No half stars. No way to clear back to 0 by pressing: add a button if you need it.
