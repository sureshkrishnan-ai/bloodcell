# Calendar

A month calendar. Weeks start on Monday.

<figure class="shot"><img src="assets/shots/c-calendar.webp" width="316" height="287" alt="Calendar" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.calendar("day", s.day)            // s.day: "2026-12-24"
```

```blood
if e.changed("day") { s.day = e.text.clone() }
```

## Signature

```blood
pub fn Ui.calendar(mut u: Ui, key: str, value: str)
```

| Argument | Meaning |
|---|---|
| `value` | the chosen date, `"YYYY-MM-DD"`, filled with the accent colour; `""` for none |

The calendar is 280 points wide: a header (‹ Month Year ›), the weekday names (`Mo` … `Su`), then the weeks.

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | a day was pressed; the date in `e.text` (`"2026-12-24"`) |

‹ and › change the month shown without changing the date and send no event. The `Ui` remembers the month shown
for each key.

## Which month shows

1. the month the user moved to with ‹ ›, else
2. the month of `value`, else
3. January 2026.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Calendar** on the Dates page ([Bloodwork › Dates › Calendar](../bloodwork/palette-dates.html#calendar)). Its properties, events and form fields are there.

## On each host

The calendar is built from boxes and text, so Linux, Windows, macOS, the web and Android show the same grid.

## Parts

| Id | Is |
|---|---|
| id + 2 | ‹ (previous month) |
| id + 6 | › (next month) |
| id + 100 + d × 4 | day d of the month shown |

## Helpers

[`cell.days_in_month`, `cell.weekday`, `cell.month_step`, `cell.shown_month`, `cell.date_of_part`](api-helpers-dates.html).

## Limits

- Fixed at 280 points wide in `cell.Ui`.
- English month and weekday names only; Monday first only.
- No minimum or maximum date, no ranges, no disabled days.
