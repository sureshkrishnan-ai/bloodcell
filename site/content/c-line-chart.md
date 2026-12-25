# Line chart

Lines over a light grid, with labels under the x axis.

<figure class="shot"><img src="assets/shots/c-line-chart.webp" width="401" height="188" alt="Line chart" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.line_chart("12,19,7,15,22\n8,11,14,9,16", "Mon\nTue\nWed\nThu\nFri", 160.0)
```

## Signature

```blood
pub fn Ui.line_chart(mut u: Ui, series: str, labels: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `series` | one series per line, numbers separated by commas |
| `labels` | one per line, spread evenly under the chart |
| `height` | the chart's height; `-1` gives 180 |

The y range runs from the smallest value (or 0, whichever is lower) to the largest. Five grid lines cross the chart
in `Theme.raised`. Series take colours in order from the chart palette: `#dc1f3a`, `#0a84ff`, `#30d158`, `#ff9f0a`,
`#bf5af2`, `#64d2ff`, `#ffd60a`, `#ff375f`. No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **LineChart** on the Data page ([Bloodwork › Data › LineChart](../bloodwork/palette-data.html#linechart)). Its properties, events and form fields are there.

## On each host

The chart is one `plot` element with its lines as `$paint` strokes, plus text labels.

| Linux | Android |
|---|---|
| strokes on a GPU canvas | `PlotView`: the same strokes drawn with an Android `Paint` |

## Recipe

```blood
pub fn FormOps.line_chart(mut o: FormOps, parent, id, x, y, w, h, series: str, labels: str, colors: str,
                          grid: str, muted: str, size: f32)
```

`cell.chart_colour(colors, i)` gives series i's colour.

## Limits

- A series needs at least two values to draw.
- No axis numbers, no legend, no points or tooltips.
- At most 98 labels.
- `cell.Ui` always uses the palette; only the designer and the recipe take `colors`.
