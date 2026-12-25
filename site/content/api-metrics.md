# Metrics

Text widths for layout. The core measures text with a table instead of a font engine, so layout needs no window
and gives the same answer every time.

```blood
pub struct Metrics {
    adv: Vec<f32>         // advance of characters 32 … 126 at 1 point, regular (95 values)
    adv_bold: Vec<f32>    // the same, semibold
    avg: f32 = 0.56       // other characters, when no rule below applies
    line: f32 = 1.3       // line height × font size
}

pub fn Metrics.width(m: Metrics, text: str, size: f32, bold: bool) -> f32
pub fn Metrics.wrap(m: Metrics, text: str, size: f32, bold: bool, max_w: f32) -> Size2
```

## Where the table comes from

| Host | Table |
|---|---|
| Linux | `Metrics {}`: empty vectors, so the built-in table of Blood `ui`'s font is used (measured with `ui.Window.measure_text`) |
| Android | measured once on the phone with `Paint` in `sans-serif` and `sans-serif-medium` at 100 points, with the font's line height, and sent with every step |

## Characters outside ASCII

| Characters | Width (em) |
|---|---|
| a few symbols apps use (⌫ × ÷ − ± … ▾ ✓ • → ° é 中) | measured values |
| other 2-byte UTF-8 (accented Latin, Greek, Cyrillic) | 0.6 |
| longer (symbols, CJK, emoji) | 1.0 |

## Wrapping

`wrap` breaks at spaces, keeps words whole, and starts a new line at `\n`. It returns the widest line and
`lines × line × size`. The core adds 1 point of slack to every text's width (the table has no kerning).

## Limits

- No kerning or ligatures. Text in scripts that join letters (Arabic, Indic scripts) is measured as separate
  characters and can come out the wrong width.
- A word longer than the room is not broken.
