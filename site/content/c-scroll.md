# Scroll view

A box whose content can be longer than the box. Blood code has `ui.scroll`; TSX apps use `Scroll`; the list, tree,
table, markdown and diff view use one inside.

<figure class="shot"><img src="assets/shots/c-scroll.webp" width="400" height="317" alt="Scroll view" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.nav_bar("nav", "Settings", "", "")
ui.scroll(cell.Layout { gap: 12.0, pad: 16.0 }) { mut ui =>
    for i in 0..s.rows.len() { ui.label(s.rows[i]) }
}
```

## ui.scroll

```blood
pub fn Ui.scroll(mut u: Ui, l: Layout, body: |mut Ui| -> ())
```

A column that scrolls when its children are taller than it.

| Layout field | In a scroll |
|---|---|
| `height` | the scroll view's height; without one it takes the room left in its parent (`flex: 1`) |
| `width` | its width |
| `gap`, `pad` | between and around the children (the content style) |
| `bg`, `radius` | its fill and corners |
| `align`, `justify`, `grow` | not used |

For a scrolling screen, make the scroll the last thing in the view's column (or the only thing), so it gets the
room left.

## In TSX

```tsx
import { Scroll } from "nsh";

<Scroll style={{ flex: 1 }} contentStyle={{ padding: 12, gap: 8 }}>
  {rows()}
</Scroll>
```

## The element

| | |
|---|---|
| Tag | `scroll` |
| Direction | vertical; horizontal with the prop `horizontal` = `true` |
| Content style | style group `c` (TSX `contentStyle`): `padding*`, `gap`, `flexDirection`, `flexWrap`, `alignItems` |

The content is laid out with no limit along the scroll axis; the scroll view's size is its own style's.

## On each host

| Linux | Android |
|---|---|
| a Blood `ui` scroll area; wheel and touchpad | a `ScrollView` or `HorizontalScrollView` holding one `FrameLayout` sized to the core's content box; the scroll bar stays visible |

## Limits

- **Linux** draws no scroll bar.
- No scroll events, no `scrollTo`, no paging or pull to refresh.
- `justifyContent` has no effect on the content (it always starts at the top).
