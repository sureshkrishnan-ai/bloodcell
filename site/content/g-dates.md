# Dates and times

Bloodcell keeps dates and times as text: `"YYYY-MM-DD"` and `"HH:MM"`. Store them as strings in your state.

## Picking a date

```blood
ui.date_picker("due", s.due, "Due date")
if s.due != "" { ui.caption("Weekday: ${weekday_name(s.due)}") }
```

```blood
if e.changed("due") { s.due = e.text.clone() }
```

```blood
fn weekday_name(date: str) -> str {
    let y = std.num.parse_i64(date[0..4]) ?? 2026
    let m = std.num.parse_i64(date[5..7]) ?? 1
    let d = std.num.parse_i64(date[8..10]) ?? 1
    let names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    names[cell.weekday(y, m, d).to_u64()]
}
```

## A calendar on the screen

```blood
ui.calendar("day", s.day)
```

The calendar always shows one month. ‹ and › move the month shown; picking a day sends `e.changed`.

## Times

```blood
ui.time_field("start", s.start)        // "09:30"
```

```blood
if e.changed("start") { s.start = e.text.clone() }
```

Hours step by 1, minutes by 5 (a designer TimeField has a `step` property).

## Today

Bloodcell has no clock function. Get today's date from Blood's standard library and format it as `"YYYY-MM-DD"`
before passing it in. Without a date, a calendar shows January 2026.

## Comparing

`"YYYY-MM-DD"` strings sort in date order, so comparing two of them as strings compares the dates.

## Helpers

`days_in_month`, `weekday`, `month_step`, `shown_month`, `time_of`, `time_step`:
[Date and time helpers](api-helpers-dates.html).

## Limits

English names, Monday first, 24-hour times; no time zones, ranges or minimum dates.
