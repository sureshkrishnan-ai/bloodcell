# Tree.layout and Frames

One flexbox pass over the whole tree.

```blood
pub fn Tree.layout(t: Tree, w: f32, h: f32, m: Metrics) -> Frames

pub struct Frames {
    frames: Vec<Frame>          // each element's box, by slot
    content: Vec<Frame>         // a scroll view's content box, by slot
    …
}

pub struct Frame { x: f32, y: f32, w: f32, h: f32 }
pub struct Size2 { w: f32, h: f32 }
pub const UNBOUNDED: f32 = 1000000000.0
```

| Argument | Is |
|---|---|
| `w`, `h` | the window in points; the root gets this box |
| `m` | text widths ([Metrics](api-metrics.html)); `t.metrics` is the host's |

Frames are in **window points**, not relative to the parent. A scroll view's children are in its content space:
`content[slot]` gives the content box; the host offsets it by the scroll position.

## Reading a frame

```blood
let f = t.layout(400.0, 300.0, cell.Metrics {})
let b = f.frames[t.find(2000)]
// b.x, b.y, b.w, b.h
```

## Rules

React Native's: see [Layout](layout.html) and [Flex keys](api-style-flex.html).

| Step | Does |
|---|---|
| measure | natural sizes, remembered for the pass by element and room |
| flow | base sizes, lines, grow and shrink, justify, cross sizes and align |
| absolute | absolutely placed children, inside the border box |
| leaves | `text`, `input`, `textarea`, `image`, `plot` and widgets: their children are not laid out |

## Cost

The core lays out again only when the tree's `version` or the window size changed. On Android the core lays out
every step and sends the frames with the operations.

## Natural size of one element

```blood
pub fn Tree.natural(t: Tree, id: u64, room_w: f32, room_h: f32, m: Metrics) -> Size2
```

`id` is a slot. Pass `cell.UNBOUNDED` for "no limit".
