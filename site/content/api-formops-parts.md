# Part ids

Which part of each component reports which id. `k` is the component's id (a multiple of 1000).

| Component | Presses | Edits |
|---|---|---|
| button, link, toggle, chip, panel (with press) | k | |
| check, switch, radio | k (row), k + 1 (widget) | |
| text box, password | | k + 1 |
| text area | | k + 1 (whole text) |
| search | k + 5 (×) | k + 1 |
| number | k + 1 (−), k + 3 (+) | k + 2 |
| slider | | k + 1 (value as text) |
| segmented, tabs, breadcrumb, steps | item i: k + 10 + i × 10 | |
| select, menu | k (face), item i: k + 10 + i × 10 | |
| list | row i: k + 10 + i × 4 | |
| tree | row i: k + 10 + i × 4; chevron: k + 13 + i × 4 | |
| table | row i: k + 20 + i × 20 | |
| rating | star i: k + 10 + i × 10 (value i + 1) | |
| pagination | ‹ k + 1, › k + 3, page p: k + 10 + p × 10 | |
| calendar | ‹ k + 2, › k + 6, day d: k + 100 + d × 4 | |
| date picker | field k + 900; calendar parts as calendar | |
| time field | hour − k + 1, + k + 3; minutes − k + 5, + k + 7 | |
| dialog | dim k, button i: k + 10 + i × 10 | |
| expander (`cell.Ui`) | k | |
| accordion, toggle group, toolbar | item i: k + 10 + i × 10 | |
| nav bar | back k + 1, action i: k + 10 + i × 10 | |
| popover | × k + 5 | |
| sheet | dim k + 1, button i: k + 10 + i × 10 | |
| command palette | dim k, command i (its line): k + 10 + i × 4 | k + 3 (query) |
| combobox | ▾ k + 5, item i (its line): k + 10 + i × 4 | k + 1 |
| colour picker | swatch i: k + 10 + i × 4 | k + 3 (code) |
| one-time code | | k + 1 |
| carousel | ‹ k + 1, › k + 3, dot i: k + 10 + i × 4 | |
| empty state | button k + 7 | |

## Limits that follow from the scheme

| Component | Most | Why |
|---|---|---|
| list, tree | 247 rows | 10 + 247 × 4 stays under 1000 |
| table | 48 rows, 8 columns | rows take 20 ids each |
| pagination, bar chart | 98 pages, 98 bars | 10 ids each |
| rating | 20 stars | |

## Helpers that read parts

[`page_of_part`](api-helpers-text.html), [`date_of_part`, `time_step`](api-helpers-dates.html).
