# Donut chart

Shares of a whole as a ring, with a legend beside it.

<figure class="shot"><img src="assets/shots/c-donut-chart.webp" width="399" height="158" alt="Donut chart" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.donut_chart("45,25,20,10", "Food\nRent\nTravel\nOther", 120.0)
```

## Signature

```blood
pub fn Ui.donut_chart(mut u: Ui, values: str, labels: str, size: f32)
```

| Argument | Meaning |
|---|---|
| `values` | numbers separated by commas |
| `labels` | one per line, in the legend |
| `size` | the ring's width and height; `-1` gives 140 |

The ring starts at 12 o'clock and runs clockwise. Each legend line shows a colour dot, the label and its share in
whole percent. Colours come from the chart palette ([Line chart](c-line-chart.html)). No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **DonutChart** on the Data page ([Bloodwork › Data › DonutChart](../bloodwork/palette-data.html#donutchart)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| strokes on a GPU canvas | `PlotView` |

The ring is drawn as thin arcs side by side.

## Limits

- No pressing a slice, no labels on the ring.
- At most 60 legend lines.
- All values 0: an empty ring.
