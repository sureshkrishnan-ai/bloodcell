# Time field

A time, 24 hours, with − and + for the hour and for the minutes.

<figure class="shot"><img src="assets/shots/c-time-field.webp" width="269" height="72" alt="Time field" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.time_field("at", s.at)            // s.at: "09:30"
```

```blood
if e.changed("at") { s.at = e.text.clone() }
```

## Signature

```blood
pub fn Ui.time_field(mut u: Ui, key: str, value: str)
```

| Argument | Meaning |
|---|---|
| `value` | `"HH:MM"`; anything else counts as `00:00` |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the new time in `e.text` |

The hour steps by 1, the minutes by 5. Times wrap round midnight (`23:55` + 5 minutes is `00:00`).

## In Bloodwork

Also on Bloodwork's Tool Palette: **TimeField** on the Dates page ([Bloodwork › Dates › TimeField](../bloodwork/palette-dates.html#timefield)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Parts

| Id | Is |
|---|---|
| id + 1, id + 3 | hour − and + |
| id + 5, id + 7 | minutes − and + |
| id + 10, id + 30 | the hour and minute boxes |

## Helpers

`cell.time_step(value, part, minutes)` and `cell.time_of(value)`: see [Date and time helpers](api-helpers-dates.html).

## Limits

- `cell.Ui` always steps minutes by 5; only the designer has a `step` property.
- No typing a time; no 12-hour display.
