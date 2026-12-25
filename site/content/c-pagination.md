# Pagination

Page buttons: ‹, up to seven page numbers around the current page, ›.

<figure class="shot"><img src="assets/shots/c-pagination.webp" width="284" height="68" alt="Pagination" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.pagination("page", s.pages, s.page)
```

```blood
if e.chosen("page") { s.page = e.index }
```

## Signature

```blood
pub fn Ui.pagination(mut u: Ui, key: str, pages: i64, current: i64)
```

| Argument | Meaning |
|---|---|
| `pages` | how many pages (1 … 98) |
| `current` | the page shown, **from 0** (the button shows `current + 1`) |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the page asked for, from 0, in `e.index` |

‹ and › ask for the page before or after; at the ends they give the same page. The page is always kept between 0
and `pages - 1` ([`cell.page_of_part`](api-helpers-text.html)).

## In Bloodwork

Also on Bloodwork's Tool Palette: **Pagination** on the Data page ([Bloodwork › Data › Pagination](../bloodwork/palette-data.html#pagination)). Its properties, events and form fields are there.

## With a table

```blood
let per = 20
ui.table("rows", "Name\tCity", page_rows(s, s.page * per, per), -1, 300.0)
ui.pagination("page", (s.count + per - 1) / per, s.page)
```

`page_rows` is your own function returning that slice of rows.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Parts

‹ at id + 1, › at id + 3, page p at id + 10 + p × 10.

## Limits

- At most 98 pages.
