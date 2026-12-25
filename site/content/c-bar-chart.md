# Bar chart

Bars for a few numbers, with a label and the value for each.

<figure class="shot"><img src="assets/shots/c-bar-chart.webp" width="373" height="182" alt="Bar chart" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.bar_chart("12,19,7,15,22", "Mon\nTue\nWed\nThu\nFri", 160.0)
```

## Signature

```blood
pub fn Ui.bar_chart(mut u: Ui, values: str, labels: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `values` | numbers separated by commas; one that is not a number counts as 0 |
| `labels` | one per line, under the bars in order |
| `height` | the chart's height; `-1` gives 160 |

The tallest value fills the room (height − 44 points); the others are in proportion. Bars are `Theme.accent`,
70 % of their slot wide. Each bar shows its value above it. No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **BarChart** on the Data page ([Bloodwork › Data › BarChart](../bloodwork/palette-data.html#barchart)). Its properties, events and form fields are there.

## Building values

```blood
let values = ""
for n in s.sales {
    if values != "" { values.push(",") }
    values.push("${n}")
}
```

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Limits

- At most **98 bars**.
- No axis, grid, negative bars or colours per bar.
- For line charts, TSX apps have [Plot](c-plot.html).
