# Text measuring

The core lays text out itself, so every host gets the same boxes. It needs to know how wide text is without
asking a font engine.

## The table

[Metrics](api-metrics.html) holds the advance of every printable ASCII character at 1 point, regular and semibold,
and a line height. A text's width is the sum of its characters' advances × the font size.

| Host | Where the numbers come from |
|---|---|
| Linux | measured once from Blood `ui`'s font and built into the core |
| Android | measured on the phone at start with Android's `Paint` (the fonts the Mounter uses) and sent with each step |

## Wrapping

Text breaks at spaces to the width it gets; `\n` starts a new line. The box is as wide as the widest line plus 1
point, and lines × 1.3 × size tall (Android: the phone font's line height).

## Why a table

- Layout needs no window: tests run without a display ([Testing layout](g-testing.html)).
- The answer is the same every run.
- A new host only measures 2 × 95 numbers.

## Where it is not exact

- No kerning: text can be a fraction narrower or wider than drawn (hence the 1 point of slack).
- Characters outside ASCII use fixed widths (0.6 em for accented letters, 1 em for symbols and CJK).
- Android wraps text itself inside the core's box (as many lines as it holds); with the phone's widths the lines
  nearly always match the core's.
