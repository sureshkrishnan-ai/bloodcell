# Search

A rounded search field with a magnifier and × to clear it.

<figure class="shot"><img src="assets/shots/c-search.webp" width="400" height="72" alt="Search" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.search("find", s.query, "Search")
```

```blood
if e.changed("find") { s.query = e.text.clone() }
```

## Signature

```blood
pub fn Ui.search(mut u: Ui, key: str, value: str, placeholder: str)
```

The × shows only while the text is not empty.

## Events

| Event | When | Details |
|---|---|---|
| `e.changed(key)` | typing | the text in `e.text` |
| `e.changed(key)` | × pressed | `e.text` is `""` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **SearchBox** on the Inputs page ([Bloodwork › Inputs › SearchBox](../bloodwork/palette-inputs.html#searchbox)). Its properties, events and form fields are there.

## In TSX

No Search component. Build it from a row with an `Image` (`cell:search`), an `Input` and a pressable × .

## On each host

| Linux | Android |
|---|---|
| a field in a rounded row, icons stroked on the GPU | an `EditText` in a row, icons drawn by `IconView` |

## Parts

| Id | Is |
|---|---|
| id | the row |
| id + 1 | the `input` (edits report it) |
| id + 3 | the magnifier icon |
| id + 5 | the × (presses report it) |

## Filtering a list

```blood
let shown = ""
for name in s.names {
    if s.query == "" || name.lower().contains(s.query.lower()) {
        if shown != "" { shown.push("\n") }
        shown.push(name)
    }
}
ui.list("names", shown, s.picked, 200.0)
```

The index in `e.chosen` is the row in the filtered list, not in `s.names`. See [Lists of items](g-lists.html).
