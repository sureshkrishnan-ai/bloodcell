# Lists of items

Components that show items take them as **one string, one item per line**. You keep the items in your state as
you like and build the string in the view.

## Building the items

```blood
fn lines(v: Vec<str>) -> str {
    let out = ""
    for x in v {
        if out != "" { out.push("\n") }
        out.push(x)
    }
    out
}
```

Watch the new line: `"a\nb\n"` (a new line after the last item) has an **empty third item**.

## Picking

```blood
ui.list("people", lines(s.people), s.picked, 240.0)
```

```blood
if e.chosen("people") { s.picked = e.index }
```

`e.index` is the row from 0. `s.picked` of `-1` shows no highlight.

## Removing the picked item

```blood
if e.pressed("remove") && s.picked >= 0 {
    let kept = Vec.new<str>()
    for i in 0..s.people.len() {
        if i.to_i64() != s.picked { kept.push(s.people[i].clone()) }
    }
    s.people = kept
    s.picked = -1
}
```

## Filtering

When you filter, the index is a row of the **shown** list. Keep the map back to your items:

```blood
fn shown(s: App) -> Vec<u64> {
    let out = Vec.new<u64>()
    for i in 0..s.people.len() {
        if s.query == "" || s.people[i].lower().contains(s.query.lower()) { out.push(i) }
    }
    out
}
```

```blood
// view
let rows = shown(s)
let text = ""
for i in rows {
    if text != "" { text.push("\n") }
    text.push(s.people[i])
}
ui.search("q", s.query, "Filter")
ui.list("people", text, -1, 240.0)

// on
if e.chosen("people") {
    let rows = shown(s)
    if e.index >= 0 && e.index.to_u64() < rows.len() { s.picked_person = rows[e.index.to_u64()].to_i64() }
}
```

## Long lists

A list shows at most 247 rows and builds all of them every screen. For more, page through them:

```blood
let per = 50u64
let from = s.page.to_u64() * per
let text = ""
for i in from..from + per {
    if i < s.people.len() {
        if text != "" { text.push("\n") }
        text.push(s.people[i])
    }
}
ui.list("people", text, -1, 300.0)
ui.pagination("page", ((s.people.len() + per - 1) / per).to_i64(), s.page)
```

## One component per item

For rows with buttons or switches in them, write one row per item in a `for` loop with built keys
(`"del${i}"`) inside a [`ui.scroll`](c-scroll.html) so the rows scroll. Every row costs elements, so page long
lists.

## Items with icons

An item written `icon:Text` shows `Text` when the part before the first `:` is an icon-style name (lowercase
letters, digits, `-`, `_`). `"Note: buy milk"` stays whole; `"todo:buy milk"` shows `buy milk`.
