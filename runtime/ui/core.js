// Bloodcell TSX runtime ("cell"): components, hooks, and the bridge to the Blood host.
//
// The app's components render a tree of Bloodcell components (<Button>, <DataTable>, ...). Each render becomes one
// line per component (frame()), which the Blood host (src/js/tsx_app.blood) turns into the same cell.Ui calls a
// Blood app writes, so every component is the Blood one, drawn by the host the Blood apps use. What the user does
// comes back as a cell.Event (kind, key, text, index) and goes to the handler the component's props name
// (tsx/spec.mjs says which: onPress for "press", onChange for "change", onSelect for "choose", ...).
//
// Line format (fields split by tabs; \t \n \\ escaped):  id  parent  Tag  key  slot  prop=value ...
// A render runs only when state changed (setState, an uncontrolled field, forceUpdate), so a key press in a big
// screen costs one render; values that did not change are not escaped again (a cache by prop).

import { SPEC } from "./components.gen.js";

// ------------------------------------------------------------------------------------------------ elements
export const Fragment = (p) => p.children;
export function jsx(type, props, key) { return { t: (type && type.cellTag) || type, p: props || {}, k: key }; }
export const jsxs = jsx, jsxDEV = jsx;
export function el(tag, props) { return { t: tag, p: props || {} }; }
/** A component creator for `tag` (jsx() sees its tag and skips the call). */
export function tag(name) { const f = (props) => el(name, props); f.cellTag = name; return f; }
export function createElement(type, props, ...children) {
  const p = { ...(props || {}) };
  if (children.length) p.children = children.length === 1 ? children[0] : children;
  return { t: (type && type.cellTag) || type, p, k: p.key };
}

// ------------------------------------------------------------------------------------------------ hooks
let current = null;          // the component instance rendering now: { hooks, i, path }
const instances = new Map(); // path -> { hooks: [], effects }
let seen = new Set();
let dirty = true;
const pendingEffects = [];

export function forceUpdate() { dirty = true; }

function hook(init) {
  if (!current) throw new Error("hooks run only inside a component");
  const h = current.hooks;
  const i = current.i++;
  if (i >= h.length) h.push(init());
  return h[i];
}
export function useState(init) {
  const h = hook(() => {
    const cell = { v: typeof init === "function" ? init() : init };
    cell.set = (n) => { const v = typeof n === "function" ? n(cell.v) : n; if (!Object.is(v, cell.v)) { cell.v = v; dirty = true; } };
    return cell;
  });
  return [h.v, h.set];
}
export function useReducer(reducer, init, initFn) {
  const [s, set] = useState(() => (initFn ? initFn(init) : init));
  return [s, (a) => set((x) => reducer(x, a))];
}
const same = (a, b) => a && b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
export function useMemo(fn, deps) {
  const h = hook(() => ({ deps: undefined, v: undefined }));
  if (!deps || !same(h.deps, deps)) { h.v = fn(); h.deps = deps; }
  return h.v;
}
export const useCallback = (fn, deps) => useMemo(() => fn, deps);
export function useRef(v) { return hook(() => ({ current: v })); }
export function useEffect(fn, deps) {
  const h = hook(() => ({ deps: undefined, cleanup: null }));
  if (!deps || !same(h.deps, deps)) { h.deps = deps; pendingEffects.push(h, fn); }
}
export function createContext(def) {
  const ctx = { def, stack: [] };
  ctx.Provider = (p) => ({ t: CtxMark, p: { ctx, value: p.value, children: p.children } });
  return ctx;
}
const CtxMark = Symbol("context");
export function useContext(ctx) { return ctx.stack.length ? ctx.stack[ctx.stack.length - 1] : ctx.def; }

// ------------------------------------------------------------------------------------------------ render
let App = null, appProps = {};
let lines = [], nextId = 0;
export const nodes = new Map();         // key -> { tag, props } of the last render
const uncontrolled = new Map();         // key -> { value, checked, selected } the user changed, for props the app left out
const timers = new Map();               // Timer key -> last fired (ms)
const vscroll = new Map();              // VirtualList key -> offset
const cache = new Map();                // key + prop -> [raw, encoded]

const esc = (s) => String(s).replace(/[\t\n\r\\]/g, (c) => ({ "\t": "\\t", "\n": "\\n", "\r": "\\r", "\\": "\\\\" }[c]));

function enc(type, v) {
  if (v == null) return "";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (!Array.isArray(v)) return String(v);
  switch (type) {
    case "csv": return v.join(",");
    case "set": return `,${v.join(",")},`;
    case "rows": return v.map((r) => (Array.isArray(r) ? r.join("\t") : String(r))).join("\n");
    case "tabs": return v.join("\t");
    case "series": return v.map((r) => (Array.isArray(r) ? r.join(",") : String(r))).join("\n");
    case "points": return v.map((s) => s.map((p) => `${p[0]},${p[1]}`).join(" ")).join("\n");
    case "paint": return v.map((op) => op.join("\t")).join("\n");
    default: return v.join("\n");
  }
}

function textOf(c) {
  if (c == null || c === false || c === true) return "";
  if (Array.isArray(c)) return c.map(textOf).join("");
  if (typeof c === "object") return "";
  return String(c);
}

function put(key, name, raw, type) {
  // big values (rows of a table) are escaped once while they stay the same object / string
  const ck = key + "\u0000" + name;
  const hit = cache.get(ck);
  if (hit && hit[0] === raw) return hit[1];
  const e = esc(enc(type, raw));
  cache.set(ck, [raw, e]);
  return e;
}

const SKIP = new Set(["children", "id", "key", "slot", "style", "className", "shadow", "gradient", "clip", "renderRow", "onEvent"]);

function emit(tag, p, parent, slot, path) {
  const spec = SPEC[tag];
  const key = p.id != null ? String(p.id) : path;
  const id = ++nextId;
  nodes.set(key, { tag, props: p });
  const u = uncontrolled.get(key);
  const f = [id, parent, tag, esc(key), esc(slot ?? "")];
  const types = {};
  if (spec) for (const [prop, type] of spec.a) types[prop] = type;
  // the text arg from children when the prop is not given
  if (spec) for (const [prop, type] of spec.a) {
    if (type === "text" && p[prop] == null) { const t = textOf(p.children); if (t !== "") f.push(`${prop}=${esc(t)}`); }
  }
  for (const name in p) {
    if (SKIP.has(name) || name.startsWith("on")) continue;
    const v = p[name];
    if (v == null || typeof v === "function" || (typeof v === "object" && !Array.isArray(v))) continue;
    f.push(`${name}=${put(key, name, v, types[name])}`);
  }
  if (u) for (const name in u) if (p[name] == null) f.push(`${name}=${esc(enc(types[name], u[name]))}`);
  if (p.style) for (const k in p.style) if (p.style[k] != null) f.push(`@style.${k}=${esc(p.style[k])}`);
  if (p.className) f.push(`@class=${esc(p.className)}`);
  if (p.shadow) f.push(`@shadow=${p.shadow.blur ?? 12},${p.shadow.dy ?? 4},${p.shadow.alpha ?? 0.25}`);
  if (p.gradient) f.push(`@gradient=${esc(p.gradient.from ?? "")},${esc(p.gradient.to ?? "")},${p.gradient.vertical ? 1 : 0}`);
  if (p.clip) f.push("@clip=1");
  lines.push(f.join("\t"));
  if (tag === "VirtualList") emitRows(key, p, id);   // after its own line: ids stay in order
  return id;
}

/** A virtual list asks only for the rows near its scroll offset (the Blood side shows rows by their slot). */
function emitRows(key, p, id) {
  if (typeof p.renderRow !== "function") return;
  const rh = p.rowHeight || 32, h = p.height > 0 ? p.height : 900;
  const off = vscroll.get(key) || 0;
  const first = Math.max(0, Math.floor(off / rh) - 10), last = Math.min(p.count || 0, Math.ceil((off + h) / rh) + 10);
  for (let r = first; r < last; r++) walk(p.renderRow(r), id, String(r), `${key}/r${r}`, true);
}

function walk(v, parent, slot, path, inBody) {
  if (v == null || v === false || v === true) return;
  if (Array.isArray(v)) { v.forEach((x, i) => walk(x, parent, slot, `${path}.${x && x.k != null ? "k" + x.k : i}`, inBody)); return; }
  if (typeof v !== "object") {
    if (inBody && String(v) !== "") emit("Text", { text: String(v) }, parent, slot, path);
    return;
  }
  const { t, p } = v;
  if (t === CtxMark) {
    p.ctx.stack.push(p.value);
    try { walk(p.children, parent, slot, path, inBody); } finally { p.ctx.stack.pop(); }
    return;
  }
  if (typeof t === "function") {
    const ipath = `${path}:${t.name || "c"}`;   // hooks belong to this component at this place
    let inst = instances.get(ipath);
    if (!inst) instances.set(ipath, (inst = { hooks: [] }));
    seen.add(ipath);
    const saved = current;
    current = { hooks: inst.hooks, i: 0 };
    let out;
    try { out = t(p); } finally { current = saved; }
    walk(out, parent, slot, path, inBody);
    return;
  }
  if (typeof t !== "string") return;
  const spec = SPEC[t];
  const id = emit(t, p, parent, slot ?? p.slot, path);
  if (!spec || !p.children) return;
  // children: a component with two panes gets its first child in slot "" and its second in "second"
  const kids = (Array.isArray(p.children) ? p.children.flat(Infinity) : [p.children]).filter((c) => c != null && c !== false && c !== true);
  if (spec.a.some((a) => a[1] === "text") && kids.every((c) => typeof c !== "object")) return;  // the text arg
  let n = 0;
  kids.forEach((c, i) => {
    const s = c && typeof c === "object" && c.p && c.p.slot != null ? String(c.p.slot) : spec.two ? (n++ === 0 ? "" : "second") : "";
    walk(c, id, s, `${path}.${c && c.k != null ? "k" + c.k : i}`, true);
  });
}

function renderOnce() {
  lines = []; nextId = 0; nodes.clear(); seen = new Set();
  walk({ t: App, p: appProps }, 0, "", "r", true);
  for (const [path, inst] of instances) if (!seen.has(path)) {
    for (const h of inst.hooks) if (h && h.cleanup) try { h.cleanup(); } catch (e) { report(e); }
    instances.delete(path);
  }
  dirty = false;
  while (pendingEffects.length) {
    const h = pendingEffects.shift(), fn = pendingEffects.shift();
    if (h.cleanup) try { h.cleanup(); } catch (e) { report(e); }
    try { const c = fn(); h.cleanup = typeof c === "function" ? c : null; } catch (e) { report(e); }
  }
}

// ------------------------------------------------------------------------------------------------ errors, logs
const logs = [];
export function report(e) { logs.push(`error: ${e && e.stack ? `${e.message}\n${e.stack}` : String(e)}`); if (logs.length > 200) logs.shift(); }
globalThis.console = globalThis.console || {};
for (const level of ["log", "info", "warn", "error", "debug"]) {
  globalThis.console[level] = (...a) => { logs.push(`${level}: ${a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")}`); if (logs.length > 200) logs.shift(); };
}

// ------------------------------------------------------------------------------------------------ JS timers
let seq = 0, nowMs = Date.now();
const jsTimers = new Map();
globalThis.setTimeout = (fn, ms = 0, ...a) => { const id = ++seq; jsTimers.set(id, { at: Date.now() + Math.max(0, +ms || 0), fn, a, every: 0 }); return id; };
globalThis.setInterval = (fn, ms = 0, ...a) => { const id = ++seq; const e = Math.max(1, +ms || 1); jsTimers.set(id, { at: Date.now() + e, fn, a, every: e }); return id; };
globalThis.clearTimeout = globalThis.clearInterval = (id) => { jsTimers.delete(id); };
globalThis.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 16);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
function runTimers() {
  nowMs = Date.now();
  for (let n = 0; n < 200; n++) {
    let next = null;
    for (const [id, t] of jsTimers) if (t.at <= nowMs && (!next || t.at < next[1].at)) next = [id, t];
    if (!next) break;
    const [id, t] = next;
    if (t.every) t.at += t.every; else jsTimers.delete(id);
    try { t.fn(...t.a); } catch (e) { report(e); }
  }
}

// ------------------------------------------------------------------------------------------------ Blood services
// The app's own Blood code answers named calls, as CrabOS's `host` does for its TSX apps (host.call(name, data),
// JSON in and out): await host.call("settings.get", { key }) runs after this frame is shown; host.callSync(...)
// answers now (QuickJS: a C callback into the app's Blood code; the web: the app's wasm export). A failure is
// thrown (rejected) as an Error whose message is Blood's. Blood pushes events back with cell.tsx_push(name, json):
// host.on(name, fn), useBlood(name, init).
const pushed = new Map();
let laterCalls = [], callSeq = 0;
const waiting = new Map();   // id -> the call the host is running
function drainPushes() {
  const raw = typeof globalThis.__blood_events === "function" ? globalThis.__blood_events() : "";
  if (!raw) return;
  for (const line of raw.split("\n")) {
    if (!line) continue;
    const tab = line.indexOf("\t");
    const name = tab < 0 ? line : line.slice(0, tab), data = tab < 0 ? "" : line.slice(tab + 1);
    let v; try { v = data === "" ? undefined : JSON.parse(data); } catch { v = data; }
    for (const fn of pushed.get(name) || []) try { fn(v); } catch (e) { report(e); }
    dirty = true;
  }
}
export class HostError extends Error { constructor(call, message) { super(message); this.name = "HostError"; this.call = call; } }
function callNow(name, data) {
  if (typeof globalThis.__blood_call !== "function") throw new HostError(name, "this app has no Blood services");
  const out = globalThis.__blood_call(name, data === undefined ? "null" : JSON.stringify(data));
  drainPushes();
  dirty = true;
  if (out.startsWith("\u0001")) throw new HostError(name, out.slice(1));
  return out === "" ? undefined : JSON.parse(out);
}
export const host = {
  /** True when the app has Blood services (its binary was built with tools/tsx/build.sh and a services file). */
  available() { return globalThis.__cell_services === "1"; },
  /** Runs `name` after this frame is shown; resolves with its JSON answer. */
  call(name, data) { return new Promise((resolve, reject) => { laterCalls.push({ id: ++callSeq, name, data, resolve, reject }); }); },
  /** Runs `name` now (quick calls: reading a setting) and returns its answer. */
  callSync: callNow,
  /** Blood -> TSX events; returns the unsubscribe. */
  on(name, fn) {
    if (!pushed.has(name)) pushed.set(name, []);
    pushed.get(name).push(fn);
    return () => { const l = pushed.get(name); const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); };
  },
};
export const onBlood = host.on;
/** A Blood push's latest value (or `init`). */
export function useBlood(name, init) {
  const [v, set] = useState(init);
  useEffect(() => host.on(name, set), [name]);
  return v;
}

// ------------------------------------------------------------------------------------------------ app api
let quitAsked = false;
export function quit() { quitAsked = true; dirty = true; }
export const colorScheme = () => (globalThis.__cell_scheme === "dark" ? "dark" : "light");
export function mount(app, props) { App = app; appProps = props || {}; dirty = true; }

// ------------------------------------------------------------------------------------------------ events from the host
function valueOf(v, node, ev) {
  if (v === "num") return Number(ev.text);
  if (v === "index") return ev.index;
  if (v === "text") return ev.text;
  if (v === "ev") return ev;
  if (v.startsWith("!")) { const k = v.slice(1); const u = uncontrolled.get(ev.key); return !(node.props[k] ?? (u && u[k]) ?? false); }
  return undefined;
}
function remember(node, key, name, value) {
  if (node.props[name] !== undefined) return;
  const u = uncontrolled.get(key) || {};
  u[name] = value;
  uncontrolled.set(key, u);
  dirty = true;
}
function call(fn, ...a) { if (typeof fn !== "function") return; try { fn(...a); } catch (e) { report(e); } }

function event(kind, key, index, text, err) {
  const ev = { kind, key, index, text, err };
  if (kind === "tick") {
    runTimers();
    for (const [k, n] of nodes) if (n.tag === "Timer") {
      const ms = Number(n.props.ms || 1000), last = timers.get(k) || 0;
      if (nowMs - last >= ms - 5) { timers.set(k, nowMs); call(n.props.onTick, text, ev); }
    }
    return;
  }
  const node = nodes.get(key);
  if (!node) return;
  const spec = SPEC[node.tag];
  if (node.tag === "VirtualList" && kind === "scroll") { vscroll.set(key, Number(text) || 0); dirty = true; }
  if (spec) for (const h in spec.e) {
    const [k, v0] = spec.e[h];
    if (k !== kind) continue;
    const v = v0 || (kind === "choose" ? "index" : kind === "change" || kind === "search" || kind === "submit" || kind === "file" ? "text" : "");
    const value = v ? valueOf(v, node, ev) : undefined;
    if (v.startsWith("!")) remember(node, key, v.slice(1), value);
    if (v) call(node.props[h], value, ev); else call(node.props[h], ev);
  }
  // fields and choices the app does not control keep what the user did
  if (kind === "change") remember(node, key, "value", node.tag === "NumberField" || node.tag === "Slider" ? Number(text) : text);
  if (kind === "choose" && ["Tabs", "Segmented", "Select", "ListBox", "ListView", "Table", "Tree", "TreeTable", "Pagination", "Carousel"].includes(node.tag)) {
    remember(node, key, node.tag === "Pagination" ? "current" : node.tag === "Carousel" ? "index" : "selected", index);
  }
  if (kind === "choose" && node.tag === "Rating") remember(node, key, "value", index);
  call(node.props.onEvent, ev);
}

/** The async calls for the host to run (one a line: id, name, data JSON); they wait for answer(). */
function takeCalls() {
  if (!laterCalls.length) return "";
  const out = laterCalls.map((c) => { waiting.set(c.id, c); return `${c.id}\t${c.name}\t${c.data === undefined ? "null" : JSON.stringify(c.data)}`; });
  laterCalls = [];
  return out.join("\n");
}
/** The host's answer to call `id`: JSON when ok, else the error message. */
function answer(id, ok, text) {
  const c = waiting.get(id);
  if (!c) return;
  waiting.delete(id);
  drainPushes();
  dirty = true;
  if (!ok) { c.reject(new HostError(c.name, text)); return; }
  let v;
  try { v = text === "" ? undefined : JSON.parse(text); } catch (e) { c.reject(new HostError(c.name, `bad answer: ${text.slice(0, 80)}`)); return; }
  c.resolve(v);
}

/** The next tick the runtime needs (ms; 0 none): JS timers, Timer components, Blood calls waiting for the frame. */
function wantTick() {
  let ms = 0;
  const now = Date.now();
  for (const t of jsTimers.values()) { const d = Math.max(1, t.at - now); if (!ms || d < ms) ms = d; }
  for (const n of nodes.values()) if (n.tag === "Timer") { const d = Number(n.props.ms || 1000); if (!ms || d < ms) ms = d; }
  if (laterCalls.length) ms = 1;
  return ms;
}

globalThis.__cellui = {
  /** The tree if it changed since the last call ("" when not). */
  frame() {
    if (!App) return "";
    drainPushes();
    for (let n = 0; n < 4 && dirty; n++) { try { renderOnce(); } catch (e) { report(e); break; } }
    const s = lines.join("\n") + (quitAsked ? "\n0\t0\t@quit\t\t" : "");
    lines = [];
    return s || "";
  },
  dirty() { return dirty; },
  event(kind, key, index, text, err) { try { event(kind, key, index, text ?? "", err ?? ""); } catch (e) { report(e); } },
  wantTick,
  calls: takeCalls,
  answer(id, ok, text) { try { answer(id, ok, text); } catch (e) { report(e); } },
  logs() { const s = logs.join("\n"); logs.length = 0; return s; },
  /** Headless tests: the props a key has, and its tag. */
  node(key) { const n = nodes.get(key); return n ? n.tag : ""; },
  keys() { return [...nodes.keys()].join("\n"); },
};
