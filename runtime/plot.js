// `nsh/base/plot`: Plot with Grid, Line and PlotAxis children. The Plot works out its children's geometry in its own
// 0..1 box (scales from xScale / yScale) and hands the host a list of strokes as the prop "$paint":
//   colour width x,y x,y ...   one stroke (a polyline) per line, points in 0..10000 (0,0 top left), "|" between
// gpu.blood draws them on a GPU canvas the size the plot gets. Axis labels are not drawn yet.
import { effect, makeNode, normalize } from "./core.js";
import { bindProp, spread } from "./rt.js";

function tag(t) { return (props) => { const n = makeNode(t); spread(n, props); return n; }; }
export const Line = tag("plot-line");
export const Grid = tag("plot-grid");
export const PlotAxis = tag("plot-axis");

const val = (v) => (typeof v === "function" ? v() : v);

function domainOf(scale, values) {
  const d = scale && scale.domain;
  if (d && d.length === 2 && isFinite(d[0]) && isFinite(d[1]) && d[0] !== d[1]) return d;
  const fin = values.filter((x) => isFinite(x));
  if (!fin.length) return [0, 1];
  const lo = Math.min(...fin), hi = Math.max(...fin);
  return lo === hi ? [lo - 1, hi + 1] : [lo, hi];
}

function paint(props, kids) {
  const lines = kids.filter((k) => k.tag === "plot-line");
  const rows = val(props.data) || [];
  const xKey = props.x || "x";
  const allX = [], allY = [];
  for (const l of lines) for (const p of val(l.props.data) || []) { allX.push(+p[l.props.x || xKey]); allY.push(+p[l.props.y || "y"]); }
  for (const r of rows) allX.push(+r[xKey]);
  const [x0, x1] = domainOf(val(props.xScale), allX);
  const [y0, y1] = domainOf(val(props.yScale), allY);
  const X = (x) => Math.round(((x - x0) / (x1 - x0)) * 10000);
  const Y = (y) => Math.round((1 - (y - y0) / (y1 - y0)) * 10000);
  const out = [];
  const stroke = (colour, width, pts) => { if (pts.length >= 2) out.push(`${colour} ${width} ${pts.join(" ")}`); };
  for (const g of kids.filter((k) => k.tag === "plot-grid")) {
    const st = g.props.style || {};
    const colour = st.stroke || "#8888884d", w = st.strokeWidth || 1;
    for (const x of val(g.props.x) || []) if (x >= x0 && x <= x1) stroke(colour, w, [`${X(x)},0`, `${X(x)},10000`]);
    for (const y of val(g.props.y) || []) if (y >= y0 && y <= y1) stroke(colour, w, [`0,${Y(y)}`, `10000,${Y(y)}`]);
  }
  for (const a of kids.filter((k) => k.tag === "plot-axis")) {
    const st = a.props.style || {}, colour = st.stroke || "#8888884d";
    const place = a.props.placement || "bottom";
    if (place === "bottom") stroke(colour, 1, ["0,10000", "10000,10000"]);
    if (place === "left") stroke(colour, 1, ["0,0", "0,10000"]);
  }
  for (const l of lines) {
    const st = l.props.style || {};
    const colour = st.stroke || "#0a84ff", w = st.strokeWidth || 2;
    const xk = l.props.x || xKey, yk = l.props.y || "y";
    const data = val(l.props.data) || [];
    if (l.props.dot && data.length === 1) {
      // a trace dot: a small cross of two strokes, in the dot's colour
      const ds = l.props.dotStyle || {}, c = ds.backgroundColor || colour;
      const px = X(+data[0][xk]), py = Y(+data[0][yk]);
      stroke(c, 5, [`${px - 60},${py}`, `${px + 60},${py}`]);
      stroke(c, 5, [`${px},${py - 60}`, `${px},${py + 60}`]);
      continue;
    }
    let run = [];
    for (const p of data) {
      const x = +p[xk], y = +p[yk];
      if (!isFinite(x) || !isFinite(y)) { stroke(colour, w, run); run = []; continue; }
      run.push(`${X(x)},${Math.max(-20000, Math.min(30000, Y(y)))}`);
    }
    stroke(colour, w, run);
  }
  return out.join("|");
}

/** <Plot data x xScale yScale>…children…</Plot>: one element ("plot") the host draws from its "$paint". */
export function Plot(props) {
  const n = makeNode("plot");
  bindProp(n, "style", () => ({ flex: 1, ...(props.style || {}) }));
  bindProp(n, "$paint", () => paint(props, normalize(props.children).filter((k) => k && k.tag)));
  return n;
}
