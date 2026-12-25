# Flex keys

| Key | Values | Default |
|---|---|---|
| `flexDirection` | `column`, `row` (`row-reverse` counts as `row`) | `column` |
| `justifyContent` | `flex-start`, `center`, `flex-end` (or `end`), `space-between`, `space-around`, `space-evenly` | `flex-start` |
| `alignItems` | `stretch`, `flex-start`, `center`, `flex-end` (or `end`) | `stretch` |
| `alignSelf` | `stretch`, `flex-start` (or `start`), `center`, `flex-end` (or `end`) | the parent's `alignItems` |
| `flex` | a number: grow n, shrink 1, basis 0 | |
| `flexGrow` | a number (used when `flex` is unset) | 0 |
| `flexShrink` | a number | 0 (1 with `flex` > 0) |
| `flexBasis` | points | auto (0 with `flex` > 0) |
| `flexWrap` | `wrap` | no wrap |
| `gap` | points, between children on both axes | 0 |
| `rowGap`, `columnGap` | points; used only when `gap` is unset, one value for both axes | |

## How the main axis is shared

1. Each child's base size: `flexBasis`, else its `width` (row) or `height` (column), else its natural size.
2. Room left over is shared by `flex` (or `flexGrow`) weight.
3. Room missing is taken away by `flexShrink` × base size, never below the child's minimum.
4. What is left after that is placed by `justifyContent`.

## Cross axis

A child with no size on the cross axis stretches when its `alignSelf` (or the parent's `alignItems`) is stretch.
Otherwise it takes its natural size and is placed by `alignSelf` / `alignItems`.

## Wrapping

With `flexWrap: wrap`, children go on as many lines as they need; lines are separated by `gap`. A single line
gets the whole cross room; wrapped lines are as tall as their tallest child.

## Differences from React Native

- `row-reverse` and `column-reverse` do not reverse the order.
- `rowGap` and `columnGap` are not separate: the first one set is used for both directions.
- `alignContent` is not read.
