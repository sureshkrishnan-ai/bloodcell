# Date and time helpers

Pure functions the calendar, date picker and time field use. Call them from your own code too.

## Dates

```blood
pub fn days_in_month(y: i64, m: i64) -> i64
pub fn weekday(y: i64, m: i64, d: i64) -> i64
pub fn shown_month(month: str, value: str) -> (i64, i64)
pub fn month_step(month: str, value: str, delta: i64) -> str
pub fn date_of_part(month: str, value: str, part: u64) -> str
```

| Function | Returns |
|---|---|
| `days_in_month(2028, 2)` | `29` (leap years by the Gregorian rule) |
| `weekday(2026, 12, 24)` | `3`: Monday is 0, Sunday 6 |
| `shown_month("", "2026-12-24")` | `(2026, 12)`: `month` (`"YYYY-MM"`) when set, else `value`'s month, else `(2026, 1)` |
| `month_step("2026-12", "", 1)` | `"2027-01"` |
| `date_of_part("2026-12", "", 196)` | `"2026-12-24"`: the day a calendar part means (part = 100 + day × 4), `""` for other parts |

## Times

```blood
pub fn time_of(value: str) -> (i64, i64)
pub fn time_step(value: str, part: u64, minutes: i64) -> str
```

| Function | Returns |
|---|---|
| `time_of("9:05")` | `(9, 5)`; `(0, 0)` when there is no `:`; hours wrap at 24, minutes at 60 |
| `time_step("23:30", 3, 5)` | `"00:30"`: part 1 / 3 is hour − / +, 5 / 7 is minutes − / + by `minutes` |

Results are always two digits each (`"HH:MM"`), wrapped round midnight.

## Example: a week from a date

```blood
fn next_week(date: str) -> str {
    let (y, m) = cell.shown_month("", date)
    let d = (std.num.parse_i64(date[8..10]) ?? 1) + 7
    let n = cell.days_in_month(y, m)
    if d <= n { return "${y}-${pad2(m)}-${pad2(d)}" }
    let (y2, m2) = cell.shown_month(cell.month_step("", date, 1), "")
    "${y2}-${pad2(m2)}-${pad2(d - n)}"
}
fn pad2(n: i64) -> str { if n < 10 { "0${n}" } else { "${n}" } }
```
