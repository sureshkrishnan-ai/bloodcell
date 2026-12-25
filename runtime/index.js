// `nsh`: the app-facing API TSX apps import (NSH's module names), on Bloodcell's runtime.
import { batch, cleanup, computed, context, effect, hostState, keyBindings, makeNode, markDirty, normalize, report,
  root, setRoot, setProp, signal, untracked, attach } from "./core.js";
import { MenuBar, MenuPanel, MENU_BAR_H } from "./menubar.js";
import { appMenu } from "./desktop.js";
import { component, getAppInfo } from "./rt.js";
import { requests, gap } from "./host.js";

export { batch, cleanup, computed, context, effect, signal, untracked };

/** Renders `app` into the window; returns a function that removes it. */
/** Renders `app` into the window, under the application menu's bar; returns a function that removes it. */
export function mount(App, props) {
  const top = makeNode("view");
  setProp(top, "style", { flex: 1 });
  const [nodes, drop] = root(() => {
    const bar = MenuBar(), panel = MenuPanel();
    const body = makeNode("view");
    setProp(body, "style", { flex: 1 });
    for (const n of normalize(component(App, props || {}))) attach(body, n, null);
    return [bar, body, panel];
  });
  for (const n of nodes) attach(top, n, null);
  setRoot(top);
  return () => { drop(); setRoot(null); };
}

// The app's area: the window under the menu bar (as NSH's runtime reports it).
export const windowSize = () => ({ width: hostState.width(), height: hostState.height() - (appMenu() ? MENU_BAR_H : 0) });
export const safeArea = () => ({ top: 0, right: 0, bottom: 0, left: 0 });
export const safeAreaInsets = () => safeArea;
export const keyboardFrame = () => ({ height: 0, duration: 0 });
export const colorScheme = () => hostState.scheme();
export function setColorScheme(s) { if (s === "light" || s === "dark") hostState.scheme.set(s); }
export const reduceMotion = () => false;
export function appInfo() { return getAppInfo() || { id: "", name: "", version: "0.0.0", build: null, development: false }; }

// The form factor the host reports (CELL_FORMFACTOR: "phone" on a phone).
const FORM = globalThis.__cell_formfactor === "phone" ? "phone" : globalThis.__cell_formfactor === "tablet" ? "tablet" : "desktop";
export const platform = {
  name: "linux", os: "linux", version: "6", idiom: FORM, formFactor: FORM, desktop: true, mobile: FORM !== "desktop",
  web: false, terminal: false, touch: FORM !== "desktop",
  select(map) { return map.linux ?? map.desktop ?? map.default; },
};

// ---------------------------------------------------------------- storage: kept by the host in a JSON file
const store = new Map(Object.entries(globalThis.__cell_storage || {}));
let storeDirty = false;
export const Storage = {
  getItem(k) { return Promise.resolve(store.has(k) ? store.get(k) : null); },
  setItem(k, v) { store.set(k, String(v)); storeDirty = true; return Promise.resolve(); },
  removeItem(k) { store.delete(k); storeDirty = true; return Promise.resolve(); },
  keys() { return Promise.resolve([...store.keys()]); },
  clear() { store.clear(); storeDirty = true; return Promise.resolve(); },
};
globalThis.__cell.storage = () => { if (!storeDirty) return ""; storeDirty = false; return JSON.stringify(Object.fromEntries(store)); };

// ---------------------------------------------------------------- clipboard: the host's, when it has one
let clip = "";
export const Clipboard = {
  writeText(t) { clip = String(t); requests.push({ kind: "clipboard", text: clip }); return Promise.resolve(); },
  write(item) { return Clipboard.writeText(item && item.text != null ? item.text : ""); },
  readText() { return Promise.resolve(globalThis.__cell_clipboard ?? clip); },
  hasText() { return Promise.resolve((globalThis.__cell_clipboard ?? clip) !== ""); },
};

export const Keyboard = { dismiss() { requests.push({ kind: "blur" }); } };

// ---------------------------------------------------------------- keymap
function norm(k) {
  const parts = String(k).toLowerCase().split("+").map((p) => p.trim()).filter(Boolean);
  const key = parts.pop() || "";
  const mods = ["mod", "alt", "shift"].filter((m) => parts.includes(m) || (m === "mod" && (parts.includes("ctrl") || parts.includes("cmd"))));
  return [...mods, key === "esc" ? "escape" : key].join("+");
}
export const keymap = {
  bind(a, b, c) {
    const pairs = typeof a === "string" ? [[a, b]] : Object.entries(a || {});
    const opts = (typeof a === "string" ? c : b) || {};
    const added = pairs.map(([written, handler]) => {
      const e = { keys: norm(written), written, handler, when: opts.when || "default" };
      keyBindings.push(e);
      return e;
    });
    const off = () => { for (const e of added) { const i = keyBindings.indexOf(e); if (i >= 0) keyBindings.splice(i, 1); } };
    cleanup(off);
    return off;
  },
  label(k) { return norm(k).split("+").map((p) => (p === "mod" ? "Ctrl" : p[0].toUpperCase() + p.slice(1))).join("+"); },
};

// ---------------------------------------------------------------- the embedding app: the app's own Blood code
// host.call(name, data) as in CrabOS (docs/CRAB-API.md names), answered by the app's Blood services: a binary built
// with tools/tsx/build.sh and a services file (src/js/tsx_app.blood: tsx_request / tsx_reply). JSON in and out; a
// failure rejects with an Error carrying Blood's message. Blood pushes events with cell.tsx_push: host.on(name, fn).
const hostHandlers = new Map();
function hostNow(name, data) {
  if (typeof globalThis.__blood_call !== "function") throw new Error(`${name}: no Blood services in this app`);
  const out = globalThis.__blood_call(name, data === undefined ? "null" : JSON.stringify(data));
  hostPushes();
  if (out.startsWith("\u0001")) { const e = new Error(out.slice(1)); e.call = name; throw e; }
  return out === "" ? undefined : JSON.parse(out);
}
function hostPushes() {
  const raw = typeof globalThis.__blood_events === "function" ? globalThis.__blood_events() : "";
  if (!raw) return;
  for (const line of raw.split("\n")) {
    if (!line) continue;
    const tab = line.indexOf("\t");
    const name = tab < 0 ? line : line.slice(0, tab);
    let v; try { v = JSON.parse(line.slice(tab + 1)); } catch { v = line.slice(tab + 1); }
    for (const fn of hostHandlers.get(name) || []) { try { batch(() => fn(v)); } catch (e) { console.error(String(e)); } }
  }
}
let hostUp = null;
let hostCalls = [], hostSeq = 0;
const hostWaiting = new Map();
globalThis.__cell.calls = () => {
  if (!hostCalls.length) return "";
  const out = hostCalls.map((c) => { hostWaiting.set(c.id, c); return `${c.id}\t${c.name}\t${c.data === undefined ? "null" : JSON.stringify(c.data)}`; });
  hostCalls = [];
  return out.join("\n");
};
globalThis.__cell.answer = (id, ok, text) => {
  const c = hostWaiting.get(id);
  if (!c) return;
  hostWaiting.delete(id);
  hostPushes();
  if (!ok) { const e = new Error(text); e.call = c.name; c.reject(e); return; }
  try { c.resolve(text === "" ? undefined : JSON.parse(text)); } catch { c.reject(new Error(`${c.name}: bad answer`)); }
};
export const host = {
  available() {
    if (hostUp === null) hostUp = globalThis.__cell_services === "1";
    return hostUp;
  },
  params: {},
  on(name, fn) {
    if (!hostHandlers.has(name)) hostHandlers.set(name, []);
    hostHandlers.get(name).push(fn);
    const off = () => { const l = hostHandlers.get(name); const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); };
    cleanup(off);
    return off;
  },
  /** Answered by the app's Blood services (cell.TsxCalls) after this handler, by the host: a Promise. */
  call(name, data) { return new Promise((resolve, reject) => { hostCalls.push({ id: ++hostSeq, name, data, resolve, reject }); }); },
  callSync(name, data) { return hostNow(name, data); },
  request(name, data) { return host.call(name, data); },
};
globalThis.__cell.hostPushes = hostPushes;

// ---------------------------------------------------------------- animation: values that jump to their target
export function createAnimatedValue(value = 0) {
  const v = signal(value);
  const node = {
    get value() { return v(); },
    setValue(x) { v.set(x); },
    interpolate(cfg) {
      const f = () => {
        const x = v(), ir = cfg.inputRange, or = cfg.outputRange;
        if (!ir || !or) return x;
        let i = 0;
        while (i < ir.length - 2 && x > ir[i + 1]) i++;
        const t = ir[i + 1] === ir[i] ? 0 : Math.max(0, Math.min(1, (x - ir[i]) / (ir[i + 1] - ir[i])));
        const a = or[i], b = or[i + 1];
        return typeof a === "number" ? a + (b - a) * t : t < 0.5 ? a : b;
      };
      return { get value() { return f(); }, interpolate: node.interpolate };
    },
    timing(to) { v.set(typeof to === "object" ? to.toValue ?? to.value : to); return { start(cb) { cb && cb({ finished: true }); }, stop() {} }; },
    spring(to) { return node.timing(to); },
    stop() {},
  };
  return node;
}

// ---------------------------------------------------------------- components apps may import by name
export function View(p) { return tagged("view", p); }
export function Text(p) { return tagged("text", p); }
export function Scroll(p) { return tagged("scroll", p); }
export function Image(p) { return tagged("image", p); }
export function Overlay(p) { return tagged("overlay", p); }
/** Several lines of text: onChangeText gets the whole text ("\n" between lines). */
export function TextArea(p) { return tagged("textarea", p); }
/** A busy spinner (Android: its own progress spinner). */
export function Spinner(p) { return tagged("spinner", p); }
export const ActivityIndicator = Spinner;
import { spread } from "./rt.js";
function tagged(tag, props) { const n = makeNode(tag); spread(n, props); return n; }

// ---------------------------------------------------------------- more of `nsh` (CrabOS apps use these; docs/TSX.md)
export { Canvas, Path2D } from "./canvas.js";
import { each as rtEach, insert as rtInsert } from "./rt.js";

/** The app is shown ("active"): Bloodcell's window has no background state yet. */
export const lifecycle = signal("active");
export const wakeCount = signal(0);
export const pixelRatio = () => 1;
export const fontScale = () => 1;

/** Opens a link or file with the desktop's handler: the app's Blood service "app.openUrl" when it has one. */
export function openUrl(url) {
  if (typeof globalThis.__blood_call === "function") return host.call("app.openUrl", { url }).then(() => ({ opened: true }), () => ({ opened: false }));
  gap("openUrl: no Blood service app.openUrl in this app");
  return Promise.resolve({ opened: false });
}

/** NSH's list: `each` items, children (item, index) per row, header / footer / empty; Bloodcell lays every row
 * out in a scroll view (no recycling yet). */
export function List(props) {
  const n = makeNode("scroll");
  spread(n, { style: props.style, contentStyle: props.contentStyle, testID: props.testID, onScroll: props.onScroll });
  const slot = (s) => (typeof s === "function" ? s() : s);
  if (props.header) rtInsert(n, () => slot(props.header));
  rtInsert(n, () => ((props.each || []).length ? null : props.empty ? slot(props.empty) : null));
  rtInsert(n, rtEach(() => props.each || [], (item, index) => props.children(typeof item === "function" ? item : () => item, typeof index === "function" ? index : () => index)));
  if (props.footer) rtInsert(n, () => slot(props.footer));
  return n;
}

/** NSH's easing curves (for createAnimatedValue's timing). */
export const Easing = {
  linear: (t) => t, ease: (t) => t * t * (3 - 2 * t), quad: (t) => t * t, cubic: (t) => t * t * t,
  in: (f) => f, out: (f) => (t) => 1 - f(1 - t), inOut: (f) => (t) => (t < 0.5 ? f(2 * t) / 2 : 1 - f(2 - 2 * t) / 2),
  bezier: () => (t) => t * t * (3 - 2 * t),
};
/** A component of the embedding Rust app (NSH's nativeComponent): Bloodcell has none; it renders its fallback. */
export function nativeComponent(name) {
  return (props) => { gap(`nativeComponent ${name}`); const v = makeNode("view"); spread(v, { style: props && props.style }); return v; };
}
