# Size keys

| Key | Values |
|---|---|
| `width`, `height` | points, or `%` of the parent's room |
| `minWidth`, `minHeight` | points |
| `maxWidth`, `maxHeight` | points; 0 means no maximum |

## Natural sizes

Without a size, an element takes its natural size:

| Element | Natural size |
|---|---|
| `text` | its words, wrapped to the room it gets, plus 1 point of slack |
| `input` | 160 wide, one line tall, at least 34 |
| `textarea` | 200 wide, 3 lines (or one per line of text) at 1.6 × font size |
| `image` | 16 × 16 for an icon, 64 × 64 for a picture |
| `checkbox`, `radio` | 20 × 20 |
| `switch` | 40 × 24 |
| `slider` | 160 × 28 |
| `progress` | 160 × 6 |
| `spinner` | 24 × 24 |
| `plot` | 200 × 120 |
| `view`, `scroll` | the room its children need, plus padding and border |

Min and max clamp the result.

## Percentages

`%` needs a bounded room. Inside something with no limit (a row's width while it is being measured, a scroll
view's content along its axis) a percentage counts as unset.
