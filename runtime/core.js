// Bloodcell runtime core: the reactive graph, the retained element tree, timers, and the bridge to the host.
//
// Apps are compiled ahead of time into calls to `nsh:rt` (element, insert, bindProp, cond, each, ...): components
// run once; only reactive expressions (accessors) run again when what they read changes. This file keeps the
// element tree those calls build and queues every change of it as an operation; the host (Blood, gpu.blood)
// drains them with __cell.ops() and sends what the user did back with __cell.event(...).

// ------------------------------------------------------------------------------------------------ reactive graph
let Listener = null;          // the computation reading signals right now (tracks them)
let Owner = null;             // the computation or root that owns computations made now
let batchDepth = 0;
const queue = new Set();      // effects to run when the current batch ends

class Computation {
  constructor(fn, kind) {
    this.fn = fn;
    this.kind = kind;         // "effect" | "memo" | "root"
    this.sources = new Set();
    this.observers = new Set();
    this.owned = [];
    this.cleanups = [];
    this.contexts = Owner ? Owner.contexts : null;
    this.owner = Owner;
    this.stale = true;
    this.value = undefined;
    this.disposed = false;
    if (Owner) Owner.owned.push(this);
  }
}

function track(node) {
  if (Listener && !Listener.disposed) {
    node.observers.add(Listener);
    Listener.sources.add(node);
  }
}

function cleanNode(c) {
  for (const s of c.sources) s.observers.delete(c);
  c.sources.clear();
  for (const o of c.owned) dispose(o);
  c.owned = [];
  const cl = c.cleanups;
  c.cleanups = [];
  for (const f of cl) { try { f(); } catch (e) { report(e); } }
}

function dispose(c) {
  if (c.disposed) return;
  c.disposed = true;
  cleanNode(c);
  c.observers.clear();
  queue.delete(c);
}

function runComputation(c) {
  if (c.disposed) return;
  cleanNode(c);
  const pl = Listener, po = Owner;
  Listener = c; Owner = c;
  try {
    const v = c.fn(c.value);
    if (c.kind === "effect" && typeof v === "function") c.cleanups.push(v);
    c.value = v;
  } catch (e) {
    report(e);
  } finally {
    Listener = pl; Owner = po;
    c.stale = false;
  }
}

function mark(c) {
  if (c.disposed) return;
  if (c.kind === "memo") {
    if (c.stale) return;
    c.stale = true;
    for (const o of [...c.observers]) mark(o);
  } else if (c.kind === "effect") {
    queue.add(c);
  }
}

function flush() {
  let guard = 0;
  while (queue.size) {
    const list = [...queue];
    queue.clear();
    for (const c of list) runComputation(c);
    if (++guard > 1000) { report(new Error("effects keep changing their own sources (stopped after 1000 rounds)")); queue.clear(); }
  }
}

export function batch(fn) {
  batchDepth++;
  try { return fn(); } finally { if (--batchDepth === 0) flush(); }
}

export function signal(value, options) {
  const node = { value, observers: new Set() };
  const equals = options && "equals" in options ? options.equals : (a, b) => a === b;
  const get = () => { track(node); return node.value; };
  get.set = (v) => {
    if (equals && equals(node.value, v)) return;
    node.value = v;
    batchDepth++;
    try { for (const o of [...node.observers]) mark(o); } finally { if (--batchDepth === 0) flush(); }
  };
  get.update = (f) => get.set(f(node.value));
  get.peek = () => node.value;
  return get;
}

export function computed(fn, options) {
  const c = new Computation(fn, "memo");
  const equals = options && "equals" in options ? options.equals : null;
  return () => {
    if (c.stale && !c.disposed) {
      const prev = c.value;
      runComputation(c);
      if (equals && c.value !== prev && equals(prev, c.value)) c.value = prev;
    }
    track(c);
    return c.value;
  };
}

export function effect(fn) {
  const c = new Computation(fn, "effect");
  runComputation(c);
}

export function untracked(fn) {
  const pl = Listener;
  Listener = null;
  try { return fn(); } finally { Listener = pl; }
}

export function cleanup(fn) { if (Owner) Owner.cleanups.push(fn); }

/** Runs `fn` under a new owner; returns [result, dispose]. */
export function root(fn) {
  const c = new Computation(null, "root");
  const pl = Listener, po = Owner;
  Listener = null; Owner = c;
  try { return [fn(), () => dispose(c)]; } finally { Listener = pl; Owner = po; }
}

let contextIds = 0;
export function context(defaultValue) {
  const id = ++contextIds;
  const read = () => {
    for (let o = Owner; o; o = o.owner) if (o.contexts && id in o.contexts) return o.contexts[id];
    return defaultValue;
  };
  read.Provider = (props) => {
    const c = new Computation(null, "root");
    c.contexts = Object.assign({}, Owner && Owner.contexts, { [id]: props.value });
    const pl = Listener, po = Owner;
    Owner = c; Listener = null;
    try { return children(() => props.children); } finally { Listener = pl; Owner = po; }
  };
  return read;
}

/** Resolves children once (reactive children stay accessors). */
export function children(fn) { return fn(); }

// ------------------------------------------------------------------------------------------------ errors and logs
const logs = [];
export function report(e) {
  const msg = e && e.stack ? `${e.message}\n${e.stack}` : String(e);
  logs.push(`error: ${msg}`);
  if (logs.length > 200) logs.shift();
}
globalThis.console = globalThis.console || {};
for (const level of ["log", "info", "warn", "error", "debug"]) {
  const prev = globalThis.console[level];
  globalThis.console[level] = (...a) => {
    logs.push(`${level}: ${a.map((x) => (typeof x === "string" ? x : safeJson(x))).join(" ")}`);
    if (logs.length > 200) logs.shift();
    if (prev && globalThis.__cellEchoConsole) prev(...a);
  };
}
function safeJson(x) { try { return JSON.stringify(x); } catch { return String(x); } }

// ------------------------------------------------------------------------------------------------ element tree
// The tree lives here and, as a copy, in the host (gpu.blood). Every change is queued as an operation; the host
// drains them with __cell.ops() (the same pattern as NSH, whose JS host queues Ops for its Rust core). One line per
// operation, fields separated by tabs:
//   c id tag            create an element ("#text", "#slot", "view", "text", "input", ...)
//   t id text           a text node's text
//   a parent id before  attach id to parent, before sibling `before` (0: at the end)
//   d id                detach (it may be attached again)
//   r id                remove id and everything under it, for good
//   p id name value     a prop ("value", "placeholder", "$press" for "has onPress", ...)
//   P id name           a prop removed
//   y id group key val  one key of a style object (group s style, h hoverStyle, a activeStyle, c contentStyle)
//   Y id group key      a style key removed
//   R id                the root element
//   K keys...           the bound keystrokes (all of them, when they change)
//   M scheme            "light" / "dark"
let nextId = 1;
export const nodes = new Map();
const ops = [];
export function markDirty() {}

const esc = (s) => String(s ?? "").replace(/[\t\n\r\\]/g, (c) => ({ "\t": "\\t", "\n": "\\n", "\r": "\\r", "\\": "\\\\" }[c]));
function op(...f) { ops.push(f.map(esc).join("\t")); }

export function makeNode(tag) {
  const n = { id: nextId++, tag, props: {}, children: [], parent: null, flat: {} };
  nodes.set(n.id, n);
  op("c", n.id, tag);
  return n;
}

export function textNode(value) {
  const n = makeNode("#text");
  n.text = value == null ? "" : String(value);
  op("t", n.id, n.text);
  return n;
}

export function detach(n) {
  if (!n.parent) return;
  const i = n.parent.children.indexOf(n);
  if (i >= 0) n.parent.children.splice(i, 1);
  n.parent = null;
  op("d", n.id);
}

export function attach(parent, child, before) {
  if (child.parent) detach(child);
  const i = before ? parent.children.indexOf(before) : -1;
  if (i >= 0) parent.children.splice(i, 0, child); else parent.children.push(child);
  child.parent = parent;
  op("a", parent.id, child.id, i >= 0 ? before.id : 0);
}

/** Drops a node and everything under it (it left the tree for good). */
export function forget(n) {
  if (!nodes.has(n.id)) return;
  if (n.parent) {
    const i = n.parent.children.indexOf(n);
    if (i >= 0) n.parent.children.splice(i, 1);
    n.parent = null;
  }
  const stack = [n];
  while (stack.length) {
    const x = stack.pop();
    nodes.delete(x.id);
    for (const c of x.children) stack.push(c);
  }
  op("r", n.id);
}

/** What an inserted value renders as: a flat list of nodes (strings and numbers as text nodes). */
export function normalize(v, out = []) {
  if (v == null || v === false || v === true) return out;
  if (Array.isArray(v)) { for (const x of v) normalize(x, out); return out; }
  if (typeof v === "function") return normalize(v(), out);
  if (typeof v === "object" && v.id && v.tag) { out.push(v); return out; }
  if (typeof v === "object" && v.__slot) { normalize(v.__slot, out); return out; }
  out.push(textNode(v));
  return out;
}

const STYLE_GROUPS = { style: "s", hoverStyle: "h", activeStyle: "a", contentStyle: "c" };  // c: a scroll view's content
const HANDLER_FLAGS = { onPress: "$press", onLongPress: "$press", onChange: "$edit", onChangeText: "$edit", onSubmit: "$edit",
  onLayout: "$layout", onFocus: "$focus", onBlur: "$focus", onScroll: "$scroll", onHoverIn: "$hover", onHoverOut: "$hover" };

function flatten(s) {
  if (!s || typeof s !== "object") return {};
  if (Array.isArray(s)) return Object.assign({}, ...s.flat(Infinity).filter(Boolean).map(flatten));
  const out = {};
  for (const k in s) {
    const v = s[k];
    if (v == null || v === false || typeof v === "function") continue;
    out[k] = typeof v === "object" ? JSON.stringify(v) : String(v);
  }
  return out;
}

/** Sets a prop and queues what the host needs of it: style keys that changed, handler flags, plain values. */
export function setProp(node, name, value) {
  const prev = node.props[name];
  if (prev === value && (value === null || typeof value !== "object")) return;
  node.props[name] = value;
  if (name === "class" || name === "className") {      // utility classes: the core turns them into style keys
    if (value == null || value === false || value === "") op("Y", node.id, "s", "class");
    else op("y", node.id, "s", "class", Array.isArray(value) ? value.filter(Boolean).join(" ") : String(value));
    return;
  }
  const group = STYLE_GROUPS[name];
  if (group) {
    const next = flatten(value), old = node.flat[group] || {};
    for (const k in next) if (old[k] !== next[k]) op("y", node.id, group, k, next[k]);
    for (const k in old) if (!(k in next)) op("Y", node.id, group, k);
    node.flat[group] = next;
    return;
  }
  if (HANDLER_FLAGS[name]) {
    const flag = HANDLER_FLAGS[name];
    const on = typeof value === "function";
    if (on !== !!node.flags?.[flag]) { (node.flags ||= {})[flag] = on; on ? op("p", node.id, flag, "1") : op("P", node.id, flag); }
    return;
  }
  if (name === "secureTextEntry") name = "secure";          // React Native's names for the same props
  if (name === "source") name = "src";
  if (name === "value" || name === "placeholder" || name === "src" || name === "numberOfLines" || name === "visible" || name === "$paint"
      || name === "checked" || name === "min" || name === "max" || name === "disabled" || name === "horizontal"
      || name === "secure" || name === "resizeMode") {
    if (value == null || value === false && name !== "visible") op("P", node.id, name);
    else op("p", node.id, name, typeof value === "object" ? (value.url ?? value.uri ?? value.name ?? JSON.stringify(value)) : String(value));
  }
}

// ------------------------------------------------------------------------------------------------ timers
let timerSeq = 0;
const timers = new Map();         // id -> { at, fn, args, every }
let nowMs = 0;                    // set by the host before each call
export function now() { return nowMs; }

globalThis.setTimeout = (fn, ms = 0, ...args) => {
  const id = ++timerSeq;
  timers.set(id, { at: nowMs + Math.max(0, +ms || 0), fn, args, every: 0 });
  return id;
};
globalThis.setInterval = (fn, ms = 0, ...args) => {
  const id = ++timerSeq;
  const every = Math.max(1, +ms || 1);
  timers.set(id, { at: nowMs + every, fn, args, every });
  return id;
};
globalThis.clearTimeout = globalThis.clearInterval = (id) => { timers.delete(id); };
globalThis.queueMicrotask = globalThis.queueMicrotask || ((f) => Promise.resolve().then(f));
globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || ((f) => setTimeout(() => f(nowMs), 16));
globalThis.cancelAnimationFrame = globalThis.cancelAnimationFrame || ((id) => clearTimeout(id));

function runTimers() {
  let ran = 0;
  for (;;) {
    let next = null;
    for (const [id, t] of timers) if (t.at <= nowMs && (!next || t.at < next[1].at)) next = [id, t];
    if (!next || ran > 500) break;
    const [id, t] = next;
    if (t.every) t.at += t.every; else timers.delete(id);
    try { batch(() => t.fn(...t.args)); } catch (e) { report(e); }
    ran++;
  }
}

function nextTimerIn() {
  let at = Infinity;
  for (const t of timers.values()) at = Math.min(at, t.at);
  return at === Infinity ? -1 : Math.max(0, Math.ceil(at - nowMs));
}

// ------------------------------------------------------------------------------------------------ host state
// What the host reports (window size, theme, ...): signals apps read through `nsh`.
export const hostState = {
  width: signal(960),
  height: signal(640),
  scheme: signal(globalThis.__cell_scheme === "dark" ? "dark" : "light"),   // light by default; CELL_SCHEME=dark overrides
  focused: signal(null),        // node id of the focused input
};

// key bindings: keystroke (normalised) -> list of handlers
export const keyBindings = [];

export let rootNode = null;
export function setRoot(n) { rootNode = n; if (n) op("R", n.id); }

// ------------------------------------------------------------------------------------------------ what the host drains
let sentKeys = "", sentScheme = "";
function drainOps() {
  const keys = [...new Set(keyBindings.map((b) => b.keys))].join("\t");
  if (keys !== sentKeys) { sentKeys = keys; ops.push(`K\t${keys}`); }
  const scheme = hostState.scheme.peek();
  if (scheme !== sentScheme) { sentScheme = scheme; op("M", scheme); }
  const s = ops.join("\n");
  ops.length = 0;
  return s;
}

/** Headless view of the tree (tests and tools): one line per node. */
function serialise() {
  const lines = [];
  const walk = (n, parent) => {
    if (n.tag === "#slot") return;
    lines.push(`${n.id}\t${parent}\t${n.tag}\t${esc(n.tag === "#text" ? n.text : "")}\t${safeJson(n.flat.s || {})}`);
    for (const c of n.children) walk(c, n.id);
  };
  if (rootNode) walk(rootNode, 0);
  return lines.join("\n");
}

// ------------------------------------------------------------------------------------------------ events from the host
function call(handler, arg) {
  if (typeof handler !== "function") return;
  try { batch(() => handler(arg)); } catch (e) { report(e); }
}

const handlersFor = {
  press(n, a) { call(n.props.onPress, { nativeEvent: a || {} }); },
  pressIn(n) { call(n.props.onPressIn, {}); },
  pressOut(n) { call(n.props.onPressOut, {}); },
  menu(n, a) { call(n.props.onContextMenu, { nativeEvent: a || {} }); },
  hoverIn(n) { call(n.props.onHoverIn, {}); },
  hoverOut(n) { call(n.props.onHoverOut, {}); },
  change(n, a) {
    const text = a && typeof a.text === "string" ? a.text : "";
    n.props.value = text;          // what is on screen now (a controlled input sets it back anyway)
    // NSH inputs: onChange({ value }); React Native's onChangeText(text)
    call(n.props.onChange, { value: text, text, nativeEvent: { text } });
    call(n.props.onChangeText, text);
  },
  submit(n) { call(n.props.onSubmit, {}); },
  focus(n) { hostState.focused.set(n.id); call(n.props.onFocus, {}); },
  blur(n) { if (hostState.focused.peek() === n.id) hostState.focused.set(null); call(n.props.onBlur, {}); },
  layout(n, a) { call(n.props.onLayout, { bounds: a, nativeEvent: { layout: a } }); },
  scroll(n, a) { call(n.props.onScroll, { nativeEvent: a }); },
  selection(n, a) { n.selection = a; call(n.props.onSelectionChange, { nativeEvent: { selection: a } }); },
};

/** keystroke as bound ("mod+shift+m", "escape") from the host's key name and modifiers. */
function matchKeys(name, mods) {
  const parts = [];
  if (mods.mod) parts.push("mod");
  if (mods.alt) parts.push("alt");
  if (mods.shift) parts.push("shift");
  parts.push(name.toLowerCase());
  const want = parts.join("+");
  let hit = false;
  for (const b of [...keyBindings].reverse()) {
    if (b.keys === want && (b.when !== "notEditing" || hostState.focused.peek() == null)) {
      call(b.handler, { keystroke: b.written });
      hit = true;
      break;
    }
  }
  return hit;
}

function event(kind, id, argJson) {
  let arg = null;
  if (argJson) { try { arg = JSON.parse(argJson); } catch { arg = argJson; } }
  if (kind === "key") return matchKeys(arg.key, arg) ? "handled" : "";
  if (kind === "resize") { batch(() => { hostState.width.set(arg.width); hostState.height.set(arg.height); }); return ""; }
  if (kind === "scheme") { hostState.scheme.set(arg); return ""; }
  const n = nodes.get(id);
  if (n && handlersFor[kind]) handlersFor[kind](n, arg);
  return "";
}

globalThis.__cell = {
  /** The host calls this first on each turn: the time now (ms), then runs due timers. */
  tick(ms) { nowMs = ms; runTimers(); return nextTimerIn(); },
  /** The operations queued since the last call (see the list above). */
  ops: drainOps,
  dirty() { return ops.length > 0; },
  tree() { return serialise(); },
  event,
  nextTimerIn,
  /** A bound keystroke as the host names it ("mod+shift+m"). */
  keyString(k) { const parts = String(k).split("+"); const key = parts.pop(); return matchKeys(key, { mod: parts.includes("mod"), shift: parts.includes("shift"), alt: parts.includes("alt") }) ? "handled" : ""; },
  logs() { const s = logs.join("\n"); logs.length = 0; return s; },
  node(id) { return nodes.get(id); },
  /** Times `n` presses of the element whose testID starts with `prefix` (handler, effects, timers, ops). */
  bench(prefix, n) {
    let target = null;
    for (const x of nodes.values()) if (x.props.testID && String(x.props.testID).startsWith(prefix)) { target = x; break; }
    if (!target) return `no ${prefix}`;
    drainOps();
    let opsBytes = 0;
    const t0 = Date.now();
    for (let i = 0; i < n; i++) { event("press", target.id, "{}"); nowMs = Date.now(); runTimers(); opsBytes += drainOps().length; }
    const ms = Date.now() - t0;
    return `${n} presses of ${prefix}: ${(ms / n).toFixed(2)} ms each in QuickJS, ${Math.round(opsBytes / n)} bytes of ops each`;
  },
  /** Headless summary: node count, the texts on screen, logs and gaps. */
  report() {
    runTimers();
    const lines = serialise().split("\n");
    const texts = lines.map((l) => l.split("\t")).filter((f) => f[2] === "#text" && f[3].trim()).map((f) => f[3]);
    const g = globalThis.__cell.gaps ? globalThis.__cell.gaps() : "";
    return `${lines.length} nodes\n${texts.slice(0, 40).join(" | ")}\n${globalThis.__cell.logs()}\nGAPS: ${g}`;
  },
};
