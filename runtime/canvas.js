// `nsh` Canvas: <Canvas draw={(cx, size) => ...} style={...} />, NSH's 2D canvas, on Bloodcell's "plot" element.
// The context records what the app draws (paths flattened to lines: arcs, ellipses and curves as short segments,
// the transform applied) as the element's "$paint": strokes "colour width x,y ...", fills "F colour x,y ...", texts
// "T colour size x,y text", points in 0..10000 of the box. `draw` runs again when a signal it reads changes or the
// box changes size. Gradients paint in their first colour; clip, dashes and shadows are not drawn.
import { makeNode, setProp, signal } from "./core.js";
import { bindProp, spread } from "./rt.js";

const num = (v) => (v && typeof v === "object" && "value" in v ? +v.value : +v);
const paintOf = (p) => (p && typeof p === "object" ? (p.value !== undefined && typeof p.value !== "object" ? String(p.value) : p.stops?.[0]?.[1] ?? "#888888") : String(p ?? "#000000"));

function withAlpha(c, a) {
  if (a >= 0.999) return c;
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c);
  if (!m) return c;
  const base = m[2] ? parseInt(m[2], 16) / 255 : 1;
  return `#${m[1]}${Math.round(base * a * 255).toString(16).padStart(2, "0")}`;
}

class Gradient {
  constructor() { this.stops = []; }
  addColorStop(at, colour) { this.stops.push([at, colour]); this.stops.sort((a, b) => a[0] - b[0]); }
}

export class Context2D {
  constructor(w, h) {
    this.w = Math.max(1, w); this.h = Math.max(1, h);
    this.out = [];
    this.m = [1, 0, 0, 1, 0, 0];
    this.stack = [];
    this.fillStyle = "#000000"; this.strokeStyle = "#000000"; this.lineWidth = 1; this.globalAlpha = 1;
    this.font = "12px sans-serif"; this.textAlign = "start"; this.textBaseline = "alphabetic"; this.lineCap = "butt"; this.lineJoin = "miter";
    this.paths = []; this.cur = null;
  }
  // ---- state
  save() { this.stack.push({ m: [...this.m], fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth, globalAlpha: this.globalAlpha, font: this.font, textAlign: this.textAlign, textBaseline: this.textBaseline }); }
  restore() { const s = this.stack.pop(); if (s) Object.assign(this, s); }
  transform(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
  setTransform(a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) { if (typeof a === "object") ({ a, b, c, d, e, f } = a); this.m = [a, b, c, d, e, f]; }
  resetTransform() { this.m = [1, 0, 0, 1, 0, 0]; }
  translate(x, y) { this.transform(1, 0, 0, 1, num(x), num(y)); }
  rotate(r) { r = num(r); const c = Math.cos(r), s = Math.sin(r); this.transform(c, s, -s, c, 0, 0); }
  scale(x, y) { this.transform(num(x), 0, 0, num(y ?? x), 0, 0); }
  getTransform() { const [a, b, c, d, e, f] = this.m; return { a, b, c, d, e, f }; }
  createLinearGradient() { return new Gradient(); }
  createRadialGradient() { return new Gradient(); }
  createConicGradient() { return new Gradient(); }
  setLineDash() {}
  getLineDash() { return []; }
  clip() {}
  clearRect() {}
  // ---- paths (kept in device points)
  pt(x, y) { const m = this.m; x = num(x); y = num(y); return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  beginPath() { this.paths = []; this.cur = null; }
  moveTo(x, y) { this.cur = { pts: [this.pt(x, y)], closed: false }; this.paths.push(this.cur); }
  lineTo(x, y) { if (!this.cur) this.moveTo(x, y); else this.cur.pts.push(this.pt(x, y)); }
  closePath() { if (this.cur) { this.cur.closed = true; const p0 = this.cur.pts[0]; this.cur = { pts: [p0], closed: false }; this.paths.push(this.cur); } }
  lastUser() {
    // the current point in user space (curves need it): invert the transform
    if (!this.cur || !this.cur.pts.length) return [0, 0];
    const [X, Y] = this.cur.pts[this.cur.pts.length - 1];
    const [a, b, c, d, e, f] = this.m, det = a * d - b * c || 1;
    return [(d * (X - e) - c * (Y - f)) / det, (-b * (X - e) + a * (Y - f)) / det];
  }
  arc(x, y, r, a0, a1, ccw) {
    x = num(x); y = num(y); r = num(r); a0 = num(a0); a1 = num(a1);
    let sweep = a1 - a0;
    if (!ccw && sweep < 0) sweep = (sweep % (2 * Math.PI)) + 2 * Math.PI;
    if (ccw && sweep > 0) sweep = (sweep % (2 * Math.PI)) - 2 * Math.PI;
    if (Math.abs(a1 - a0) >= 2 * Math.PI) sweep = ccw ? -2 * Math.PI : 2 * Math.PI;
    const n = Math.max(4, Math.ceil(Math.abs(sweep) / (Math.PI / 24)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (sweep * i) / n;
      if (i === 0 && !this.cur) this.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
      else this.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
    }
  }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) {
    this.save(); this.translate(x, y); this.rotate(rot); this.scale(num(rx) || 1, num(ry) || 1);
    this.arc(0, 0, 1, a0, a1, ccw); this.restore();
  }
  arcTo(x1, y1, x2, y2) { this.lineTo(x1, y1); }
  rect(x, y, w, h) { x = num(x); y = num(y); w = num(w); h = num(h); this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  roundRect(x, y, w, h, radii) {
    x = num(x); y = num(y); w = num(w); h = num(h);
    let r = Array.isArray(radii) ? num(radii[0] ?? 0) : num(radii ?? 0);
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    if (!r) return this.rect(x, y, w, h);
    this.moveTo(x + r, y);
    this.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
    this.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    this.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    this.arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI);
    this.closePath();
  }
  quadraticCurveTo(cx, cy, x, y) {
    const [x0, y0] = this.lastUser(); cx = num(cx); cy = num(cy); x = num(x); y = num(y);
    for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; this.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y); }
  }
  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    const [x0, y0] = this.lastUser(); [c1x, c1y, c2x, c2y, x, y] = [c1x, c1y, c2x, c2y, x, y].map(num);
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      this.lineTo(u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x, u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y);
    }
  }
  // ---- output
  P(p) { return `${Math.round((p[0] / this.w) * 10000)},${Math.round((p[1] / this.h) * 10000)}`; }
  lw() { const m = this.m; return Math.max(0.5, num(this.lineWidth) * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]))); }
  stroke(path) {
    const list = path instanceof Path2D ? path.replay(this) : this.paths;
    const c = withAlpha(paintOf(this.strokeStyle), this.globalAlpha);
    for (const sp of list) {
      const pts = sp.closed && sp.pts.length > 1 ? [...sp.pts, sp.pts[0]] : sp.pts;
      if (pts.length >= 2) this.out.push(`${c} ${this.lw().toFixed(2)} ${pts.map((p) => this.P(p)).join(" ")}`);
    }
  }
  fill(path) {
    const list = path instanceof Path2D ? path.replay(this) : this.paths;
    const c = withAlpha(paintOf(this.fillStyle), this.globalAlpha);
    for (const sp of list) if (sp.pts.length >= 3) this.out.push(`F ${c} ${sp.pts.map((p) => this.P(p)).join(" ")}`);
  }
  fillRect(x, y, w, h) { const keep = this.paths; this.beginPath(); this.rect(x, y, w, h); this.fill(); this.paths = keep; }
  strokeRect(x, y, w, h) { const keep = this.paths; this.beginPath(); this.rect(x, y, w, h); this.stroke(); this.paths = keep; }
  size() { const m = /(\d+(?:\.\d+)?)px/.exec(this.font); return m ? +m[1] : 12; }
  measureText(t) { const s = this.size(); return { width: String(t).length * s * 0.56, actualBoundingBoxAscent: s * 0.8, actualBoundingBoxDescent: s * 0.2 }; }
  fillText(t, x, y) {
    const s = this.size(), wdt = this.measureText(t).width;
    let dx = 0;
    if (this.textAlign === "center") dx = -wdt / 2; else if (this.textAlign === "right" || this.textAlign === "end") dx = -wdt;
    let dy = -s * 0.8;
    if (this.textBaseline === "middle") dy = -s / 2; else if (this.textBaseline === "top" || this.textBaseline === "hanging") dy = 0; else if (this.textBaseline === "bottom") dy = -s;
    const p = this.pt(num(x) + dx, num(y) + dy);
    const c = withAlpha(paintOf(this.fillStyle), this.globalAlpha);
    this.out.push(`T ${c} ${(s * Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2]))).toFixed(1)} ${this.P(p)} ${String(t).replace(/%/g, "%25").replace(/\|/g, "%7C")}`);
  }
  strokeText(t, x, y) { this.fillText(t, x, y); }
  drawImage() {}
}

/** A path kept for later (NSH's Path2D): its calls replayed into the context that strokes or fills it. */
export class Path2D {
  constructor(p) { this.calls = p instanceof Path2D ? [...p.calls] : []; }
  replay(cx) { const keep = [cx.paths, cx.cur]; cx.beginPath(); for (const [k, a] of this.calls) cx[k](...a); const out = cx.paths; [cx.paths, cx.cur] = keep; return out; }
  addPath(p) { this.calls.push(...p.calls); }
}
for (const k of ["moveTo", "lineTo", "closePath", "arc", "arcTo", "ellipse", "rect", "roundRect", "quadraticCurveTo", "bezierCurveTo"]) {
  Path2D.prototype[k] = function (...a) { this.calls.push([k, a]); };
}

/** <Canvas draw={(cx, { width, height }) => ...}>: the app's drawing on a plot element. */
export function Canvas(props) {
  const n = makeNode("plot");
  const box = signal({ width: 0, height: 0 });
  const { draw, ...rest } = props;
  spread(n, rest);
  setProp(n, "onLayout", (e) => {
    const b = e && e.bounds;
    if (b && (b.width !== box.peek().width || b.height !== box.peek().height)) box.set({ width: b.width, height: b.height });
    if (typeof props.onLayout === "function") props.onLayout(e);
  });
  bindProp(n, "$paint", () => {
    const { width, height } = box();
    if (!width || !height || typeof props.draw !== "function") return "";
    const cx = new Context2D(width, height);
    try { props.draw(cx, { width, height }); } catch (e) { console.error(String(e && e.stack || e)); }
    return cx.out.join("|");
  });
  return n;
}
