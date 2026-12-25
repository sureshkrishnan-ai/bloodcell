# Plot (TSX)

Line charts for TSX apps: a `Plot` with `Line`, `Grid` and `PlotAxis` children.

```tsx
import { Plot, Line, Grid, PlotAxis } from "nsh/base/plot";

<Plot x="t" yScale={{ domain: [0, 100] }} style={{ height: 160 }}>
  <Grid y={[25, 50, 75]} />
  <PlotAxis placement="bottom" />
  <Line data={points()} y="value" style={{ stroke: "#dc1f3a", strokeWidth: 2 }} />
</Plot>
```

## Props

| On | Prop | Meaning |
|---|---|---|
| `Plot` | `data`, `x` | rows and the x key (default `"x"`); used for the x range |
| `Plot` | `xScale`, `yScale` | `{ domain: [lo, hi] }`; without one, the data's range |
| `Line` | `data`, `x`, `y` | its own rows and keys (`y` default `"y"`) |
| `Line` | `style.stroke`, `style.strokeWidth` | colour (`#0a84ff`) and width (2) |
| `Line` | `dot`, `dotStyle.backgroundColor` | with one row: a small cross at that point |
| `Grid` | `x`, `y` | lists of positions for vertical and horizontal lines |
| `PlotAxis` | `placement` | `"bottom"` or `"left"`: a line along that edge |

## How it works

The `Plot` works out its children's lines in its own box (scales from `xScale` and `yScale`, or the data's range)
and gives the host one prop, `$paint`:

```
colour width x,y x,y …|colour width x,y …
```

One stroke per line, points from 0 to 10000 (0,0 top left), `|` between strokes. The core turns it into segments;
the host draws them.

## On each host

| Linux | Android |
|---|---|
| strokes on a GPU canvas the size the plot gets (in chunks of 250 segments) | `PlotView` draws `plot` elements (the line and donut charts use it); TSX apps do not run on Android yet |

## Limits

- Axis labels are not drawn yet.
- Lines only: no areas, bars or points. For bars, Blood code has [bar chart](c-bar-chart.html).
