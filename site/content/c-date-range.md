# Date range

A month calendar that picks a range: the first press sets the start, the second the end; the days between are
filled.

See it live in the [Gallery](gallery.html) (DateRange).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.date_range("trip", s.trip)
    ui.caption("From ${cell.range_start(s.trip)} to ${cell.range_end(s.trip)}")
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("trip") { s.trip = e.text.clone() }
}
```

## Signature

```blood
pub fn Ui.date_range(mut u: Ui, key: str, value: str)
```

| Argument | Meaning |
|---|---|
| `value` | `"YYYY-MM-DD..YYYY-MM-DD"`; `""` none; `"2026-12-03.."` while only the start is picked |

‹ and › change the month shown; the `Ui` remembers the month by key.

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the new range in `e.text` (its end empty while only the start is picked) |

A press before the start begins a new range.

## Helpers

| Function | Gives |
|---|---|
| `cell.range_start(r)`, `cell.range_end(r)` | the two dates as text |
| `cell.range_pick(r, day)` | the range after picking `day` (what the component does) |

## In Bloodwork

Also on Bloodwork's Tool Palette: **DateRangePicker** on the Dates page ([Bloodwork › Dates › DateRangePicker](../bloodwork/palette-dates.html#daterangepicker)). Its properties, events and form fields are there.

## Limits

- One month at a time; no two-month view.
- No disabled days (past dates, bookings): check the range in `on` and show an [alert](c-alert.html).
- Weeks start on Monday.
