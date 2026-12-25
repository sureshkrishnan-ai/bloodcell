# Steps

The steps of a task as numbered circles joined by lines. Done steps show a tick.

<figure class="shot"><img src="assets/shots/c-steps.webp" width="399" height="60" alt="Steps" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.steps("order", "Cart\nAddress\nPay", s.step)
```

```blood
if e.chosen("order") && e.index < s.step { s.step = e.index }   // go back only
```

## Signature

```blood
pub fn Ui.steps(mut u: Ui, key: str, items: str, current: i64)
```

| Argument | Meaning |
|---|---|
| `items` | one step per line |
| `current` | the step you are on, from 0. Steps before it are done (✓); it is filled; later ones are outlined |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a step was pressed; its index in `e.index` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Steps** on the Feedback page ([Bloodwork › Feedback › Steps](../bloodwork/palette-feedback.html#steps)). Its properties, events and form fields are there.

## On each host

Boxes, text and icons: the same on Linux, Windows, macOS, the web and Android.

## Parts

Step i is the pressable `view` at id + 10 + i × 10: circle + 1, number or tick + 2, title + 4, the line after it
+ 6.
