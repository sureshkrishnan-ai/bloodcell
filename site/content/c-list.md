# List

A list box: rows in a scroll view, one of them chosen.

<figure class="shot"><img src="assets/shots/c-list.webp" width="400" height="196" alt="List" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.list("fruit", "Apple\nBanana\nCherry\nDate", s.fruit, 140.0)
```

```blood
if e.chosen("fruit") { s.fruit = e.index }
```

## Signature

```blood
pub fn Ui.list(mut u: Ui, key: str, items: str, selected: i64, height: f32)
```

| Argument | Meaning |
|---|---|
| `items` | one row per line; `icon:Text` shows `Text` |
| `selected` | the highlighted row, `-1` for none |
| `height` | the box in points; rows scroll inside it |

Rows are 34 points tall with 2 points between them. The chosen row is filled with `Theme.accent`.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the row's index in `e.index` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **ListBox** on the Lists page ([Bloodwork › Lists › ListBox](../bloodwork/palette-lists.html#listbox)). Its properties, events and form fields are there.

## In TSX

There is no list component; map your items to rows in a `Scroll`. See [Writing TSX apps](g-tsx.html).

## On each host

| Linux | Android |
|---|---|
| a scroll view; scroll with the wheel or touchpad | a `ScrollView` with a scroll bar that stays visible |

## Parts

The `scroll` at the id. Row i is the pressable `view` at id + 10 + i × 4, its text at + 1.

## Limits

- At most **247 rows**; more are not shown. Page through longer lists ([Lists of items](g-lists.html)).
- **Linux** draws no scroll bar.
- All rows are built every screen: there is no virtual scrolling.
- The list does not scroll to the chosen row by itself.
