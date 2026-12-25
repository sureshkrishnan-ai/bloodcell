# Scrolling

## A scroll view

`ui.scroll` is a column that scrolls when its children are taller than it: `height` points tall, or (no height) the
room left in its parent.

```blood
ui.col(cell.Layout { gap: 8.0, pad: 12.0, grow: true }) { mut ui =>
    ui.title("Feed")
    ui.scroll(cell.Layout { gap: 8.0, height: 200.0 }) { mut ui =>
        for i in 0..30 { ui.card { mut ui => ui.label("Post ${i + 1}") } }
    }
}
```

In TSX: `<Scroll style={{ flex: 1 }} contentStyle={{ gap: 8, padding: 12 }}>…</Scroll>`.

A screen taller than the window scrolls as a whole on Linux (windows are at most 900 points tall) and on Android.

| | GPU host (Linux, Windows, macOS, web) | Android |
|---|---|---|
| wheel, touchpad, finger | yes | finger, with the system's fling and overscroll |
| scroll bar | no | yes |
| horizontal scrolling | not on Linux | `HorizontalScrollView` for horizontal scrolls |

## Long content

Thousands of rows: [`virtual_list`](c-virtual-list.html), which makes only the rows on screen and reports its
offset (`e.scrolled(key)`). A [terminal](c-terminal.html) scroll follows its end as output grows.

## Scroll offsets

Elements written by TSX with `onScroll`, and virtual lists, report offsets: the GPU host polls them every 100 ms
while such a scroll is on screen.

## Not yet

- Scrolling from code (`scrollTo`, scroll a row into view), keeping the position when items are added at the top.
- Paging and snapping, pull to refresh, zooming.
- Scroll-linked effects (a header that shrinks).
- Moving a focused field above the on-screen keyboard (Android does this itself for `EditText`).
- Nested scroll views in the same direction.
