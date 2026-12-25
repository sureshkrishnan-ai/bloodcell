# Number

A number with − and + buttons.

<figure class="shot"><img src="assets/shots/c-number.webp" width="400" height="72" alt="Number" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.number("qty", s.qty, 1.0)
```

```blood
if e.changed("qty") { s.qty = std.num.parse_f64(e.text) ?? s.qty }
```

## Signature

```blood
pub fn Ui.number(mut u: Ui, key: str, value: f64, step: f64)
```

| Argument | Meaning |
|---|---|
| `value` | the number shown; whole numbers show without `.0` |
| `step` | what − and + change it by |

## Events

| Event | When | `e.text` |
|---|---|---|
| `e.changed(key)` | − or + pressed | the new number (`value - step` or `value + step`) |
| `e.changed(key)` | typed in the field | what is typed, which may not be a number |

Always parse with a fallback: `std.num.parse_f64(e.text) ?? s.qty`. Clamp it yourself if it has a range.

## In Bloodwork

Also on Bloodwork's Tool Palette: **NumberInput** on the Inputs page ([Bloodwork › Inputs › NumberInput](../bloodwork/palette-inputs.html#numberinput)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| two square buttons and a centred field | two layouts with `TextView`s and an `EditText` |

## Parts

| Id | Is |
|---|---|
| id + 1 | − (press) |
| id + 2 | the `input` (edits) |
| id + 3 | + (press) |
| id + 4 | the field's fill |

## Limits

- No minimum or maximum. Clamp in `on`.
- No number keyboard on Android (a plain text field).
