# More charts

Area, scatter, pie, grouped or stacked bars, and the small sparkline, beside the [bar](c-bar-chart.html),
[line](c-line-chart.html) and [donut](c-donut-chart.html) charts.

See it live in the [Gallery](gallery.html) (Charts, and the Stocks app's sparklines).

```blood
ui.area_chart("3,5,4,8,7,9\n1,2,2,3,5,4", "Mon\nTue\nWed\nThu\nFri\nSat", 160.0)
ui.scatter_chart("1,2 2,3 3,5 4,4\n1,5 2,4 3,2 4,1", "North\nSouth", 160.0)
ui.pie_chart("45,30,25", "Rent\nFood\nOther", 140.0)
ui.multi_bar_chart("4,6,5\n2,3,4", "Q1\nQ2\nQ3", "Online\nShop", true, 160.0)
ui.row(cell.Layout { gap: 8.0, align: "center" }) { mut ui =>
    ui.label("ACME")
    ui.sparkline("140,141,139,143,142,145", 80.0, 24.0)
}
```

## Signatures

```blood
pub fn Ui.area_chart(mut u: Ui, series: str, labels: str, height: f32)
pub fn Ui.scatter_chart(mut u: Ui, series: str, names: str, height: f32)
pub fn Ui.pie_chart(mut u: Ui, values: str, labels: str, size: f32)
pub fn Ui.multi_bar_chart(mut u: Ui, series: str, labels: str, names: str, stacked: bool, height: f32)
pub fn Ui.sparkline(mut u: Ui, values: str, w: f32, h: f32)
```

| Chart | Data |
|---|---|
| area | `series` one a line, values comma-separated; `labels` under the x axis, one a line |
| scatter | `series` one a line, each `"x,y x,y …"`; `names` the series for a legend (`""` none) |
| pie | `values` comma-separated; `labels` one a line, shown as a legend; `size` points across |
| multi bar | `series` one a line (one value per group); `labels` the groups; `names` the series (legend); `stacked` piles them, else side by side |
| sparkline | `values` comma-separated, a line `w` × `h` points in the accent colour, no axes |

Colours come from a fixed palette of eight: red, blue, green, orange, purple, cyan, yellow, pink (the sparkline uses
the theme's accent). The `FormOps` recipes take a colour list; the `cell.Ui` calls do not.

## Events

None: charts only show. Put a chart in a [card](c-card.html) with buttons to switch what it shows.

## In Bloodwork

Also on Bloodwork's Tool Palette: **AreaChart** on the Data page ([Bloodwork › Data › AreaChart](../bloodwork/palette-data.html#areachart)); **ScatterChart** on the Data page ([Bloodwork › Data › ScatterChart](../bloodwork/palette-data.html#scatterchart)); **PieChart** on the Data page ([Bloodwork › Data › PieChart](../bloodwork/palette-data.html#piechart)); **StackedBarChart** on the Data page ([Bloodwork › Data › StackedBarChart](../bloodwork/palette-data.html#stackedbarchart)); **Sparkline** on the Data page ([Bloodwork › Data › Sparkline](../bloodwork/palette-data.html#sparkline)). Their properties, events and form fields are there.

## Limits

- No tooltips or crosshair on hover, no zoom or pan.
- No per-chart colours from code; no axis titles.
- Long series are drawn point by point; keep a chart to a few hundred points.
