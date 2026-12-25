# Date picker

A date field that opens a calendar under it.

<figure class="shot"><img src="assets/shots/c-date-picker.webp" width="400" height="72" alt="Date picker" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). Closed; pressing it opens the calendar.</figcaption></figure>

```blood
ui.date_picker("when", s.when, "Pick a date")
```

```blood
if e.changed("when") { s.when = e.text.clone() }
```

## Signature

```blood
pub fn Ui.date_picker(mut u: Ui, key: str, value: str, placeholder: str)
```

| Argument | Meaning |
|---|---|
| `value` | `"YYYY-MM-DD"`, or `""` to show the placeholder |
| `placeholder` | grey text while there is no date |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | a day was picked; the date in `e.text`. The calendar closes. |

Pressing the field opens and closes the calendar; ‹ › change its month. Neither sends an event.

## In Bloodwork

Also on Bloodwork's Tool Palette: **DatePicker** on the Dates page ([Bloodwork › Dates › DatePicker](../bloodwork/palette-dates.html#datepicker)). Its properties, events and form fields are there.

## On each host

Built from boxes, text and the calendar icon: Linux, Windows, macOS, the web and Android show the same.

## How the calendar sits

| Where | Open calendar |
|---|---|
| `cell.Ui` | in the flow under the field: what follows moves down |
| Designer form | floats over the form, 4 points under the field |

## Parts

The field is at id + 900 (its press opens the calendar), its text at + 1, its icon at + 3. The calendar uses the
ids of [Calendar](c-calendar.html), from the id.

## Limits

- Borders are `Theme.field` in `cell.Ui`, a fixed grey (`#48484a`) in designer forms.
- No typing a date into the field.
