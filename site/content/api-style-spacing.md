# Spacing keys

| Key | Is |
|---|---|
| `padding` | inside, all sides |
| `paddingHorizontal`, `paddingVertical` | inside, left and right / top and bottom |
| `paddingLeft`, `paddingTop`, `paddingRight`, `paddingBottom` | inside, one side |
| `margin` | outside, all sides |
| `marginHorizontal`, `marginVertical` | outside, two sides |
| `marginLeft`, `marginTop`, `marginRight`, `marginBottom` | outside, one side |

The most specific key wins: `paddingLeft`, then `paddingHorizontal`, then `padding`.

Values are points. `auto` margins are not supported, and percentages count as 0.

## Padding and borders

Padding and `borderWidth` both sit inside the element's frame: children are laid out in the box that is left.

## Scroll content

A scroll view's content padding goes in its content style (group `c`, TSX `contentStyle`), not its own style.
See [Style groups](api-style-groups.html).
