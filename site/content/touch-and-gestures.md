# Touch and gestures

What a finger or the mouse can do in a Bloodcell app today.

## Presses

Every pressable component reports a press with its key: `e.pressed("save")`. Pressing works the same with the mouse
(Linux, Windows, macOS, web) and touch (Android, the web on a phone). In TSX, `onPress` on any `View` makes it
pressable; `hoverStyle` and `activeStyle` give it hover and pressed fills (GPU host).

## Drags

| Gesture | Component | Event |
|---|---|---|
| move a box | [`dragger`](c-dragger.html) | `e.dragged(key)`, `cell.drag_of(e.text)`: phase, position, distance |
| resize panes | [`resizable`](c-resizable.html), [`resizable_rows`](c-resizable.html) | `e.changed(key)`, the new ratio |
| reorder a list, drop on a target | [`drag_list`](c-drag-list.html) | `e.dropped(key)`; `cell.list_move` |
| move dock tabs | [`dock`](c-dock.html) | `e.changed(key)`, the new layout |
| slide a value | [`slider`](c-slider.html), [`range_slider`](c-range-slider.html) | `e.changed(key)` |

## Taps at a point

A [canvas](c-canvas.html) reports where it was tapped: `e.tapped("pad")`, `cell.tap_x(e.text)`, `cell.tap_y(e.text)`.

## Hover and long press

[Hover cards and tooltips](c-hover-card.html) open while the pointer is over their trigger; on a phone a long press
opens them and a press anywhere closes them.

## Scrolling

Scroll views scroll with the wheel, the touchpad and a finger ([Scrolling](scrolling.html)).

## Not yet

- Pinch, rotate and two-finger pan; raw touch points.
- A responder system or pan handler for any view (`PanResponder`); drags work only through the components above.
- `hitSlop`, `pointerEvents`, and children that take presses outside their parent.
- Right and middle mouse buttons (the GPU host receives the left button only), so context menus open from a
  button or a long press, not a right click.
- Swipe actions on list rows.
