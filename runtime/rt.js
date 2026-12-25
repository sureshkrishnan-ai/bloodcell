// `nsh:rt`: what compiled TSX calls. Same names and arguments as the apps' compiler emits.
import { attach, computed, detach, effect, forget, makeNode, markDirty, normalize, root, setProp, textNode, untracked } from "./core.js";

let appInfo = null;
export function setup(tailwind, theme, appearance, statusBar, app) {
  try { appInfo = app ? JSON.parse(app) : null; } catch { appInfo = null; }
}
export function getAppInfo() { return appInfo; }

/** `element(tag)`: a new host element ("view", "text", "input", "scroll", "image", "overlay"). */
export function element(tag) { return makeNode(tag || "view"); }

/** `text(value)`: a new text node. */
export function text(value) { return textNode(value); }

/** `append(parent, child)`: a static child at the end. */
export function append(parent, child) {
  for (const n of normalize(child)) attach(parent, n, null);
}

/** `insert(parent, value, marker)`: children before `marker` (or at the end), following `value` when it is an
 * accessor. A hidden slot keeps the place, so later static children stay after it. */
export function insert(parent, value, marker) {
  const slot = makeNode("#slot");
  attach(parent, slot, marker || null);
  let current = [];
  const place = (list) => {
    for (const n of current) if (!list.includes(n) && n.parent === parent) detach(n);
    for (const n of list) attach(parent, n, slot);
    current = list;
    markDirty();
  };
  // an accessor, or an array holding accessors (a mixed child list): follow it
  if (typeof value === "function" || hasAccessor(value)) effect(() => place(normalize(value)));
  else place(normalize(value));
}

function hasAccessor(v) {
  return Array.isArray(v) && v.some((x) => typeof x === "function" || hasAccessor(x));
}

/** `prop(node, name, value)`: a static prop. */
export function prop(node, name, value) {
  if (name === "ref") { if (typeof value === "function") value(refOf(node)); return; }
  setProp(node, name, value);
}

/** `bindProp(node, name, get)`: a prop following `get()`. */
export function bindProp(node, name, get) {
  effect(() => setProp(node, name, get()));
}

/** `spread(node, props)`: every prop of `props` (getters followed). */
export function spread(node, props) {
  if (!props) return;
  for (const key of Object.keys(props)) {
    if (key === "children") { insert(node, () => props.children); continue; }
    const d = Object.getOwnPropertyDescriptor(props, key);
    if (d && d.get) bindProp(node, key, () => props[key]);
    else prop(node, key, props[key]);
  }
}

/** `component(Comp, props)`: renders a component (untracked). */
export function component(Comp, props) {
  return untracked(() => Comp(props || {}));
}

/** `cond(when, then, otherwise)`: `then()` while `when()` is truthy, else `otherwise()`, each rendered once per
 * change of truthiness under its own owner. */
export function cond(when, then, otherwise) {
  const truthy = computed(() => !!(typeof when === "function" ? when() : when));
  let last, nodes = [], drop = null;
  return () => {
    const t = truthy();
    if (t !== last) {
      if (drop) drop();
      for (const n of nodes) if (!n.parent) forget(n);
      last = t;
      const f = t ? then : otherwise;
      [nodes, drop] = root(() => (f ? normalize(untracked(() => f())) : []));
    }
    return nodes;
  };
}

/** `each(list, render, key)`: `render(item, index)` (accessors) per item of `list()`, one row per key kept while
 * the key stays. `key` is a function, "index", or absent (the item itself). */
export function each(list, render, key) {
  let rows = new Map();
  return () => {
    const items = list() || [];
    const next = new Map();
    const out = [];
    items.forEach((item, i) => {
      const k = typeof key === "function" ? key(item, i) : key === "index" ? i : item;
      let row = rows.get(k);
      if (row && !next.has(k)) {
        if (row.item.peek() !== item) row.item.set(item);
        if (row.index.peek() !== i) row.index.set(i);
        rows.delete(k);
      } else {
        const itemSig = signalLike(item), indexSig = signalLike(i);
        const [nodes, drop] = root(() => normalize(untracked(() => render(itemSig, indexSig))));
        row = { item: itemSig, index: indexSig, nodes, drop };
      }
      next.set(next.has(k) ? `${String(k)}#${i}` : k, row);
      out.push(...row.nodes);
    });
    for (const row of rows.values()) { row.drop(); for (const n of row.nodes) forget(n); }
    rows = next;
    return out;
  };
}

import { signal as makeSignal } from "./core.js";
function signalLike(v) { return makeSignal(v); }

/** `merge(...sources)`: own enumerable props of each source, later ones winning; getters stay getters. */
export function merge(...sources) {
  const out = {};
  for (const s of sources) {
    if (!s) continue;
    for (const key of Object.keys(s)) {
      const d = Object.getOwnPropertyDescriptor(s, key);
      Object.defineProperty(out, key, { ...d, configurable: true, enumerable: true });
    }
  }
  return out;
}

/** `list(...)`: a virtual list (rendered as a plain each here). */
export function list(opts) { return each(() => opts.items || opts.data || [], opts.render || opts.renderItem, opts.key); }

/** `ref(target, node, name)`: calls a function ref with the element. */
export function ref(target, node) {
  if (typeof target === "function") { target(refOf(node)); return true; }
  return false;
}

export function font(uri, family) { return family; }
export function metaUrl(path) { return `file:///app/${path}`; }
export function i18n() {}

// What a ref gets: the node with the imperative methods apps call (focus, blur, select, setSelection, measure).
const refs = new WeakMap();
function refOf(node) {
  if (refs.has(node)) return refs.get(node);
  const r = {
    focus() { node.request = { ...(node.request || {}), focus: true }; markDirty(); },
    blur() { node.request = { ...(node.request || {}), blur: true }; markDirty(); },
    select() { node.request = { ...(node.request || {}), selectAll: true }; markDirty(); },
    setSelection(start, end = start) { node.selection = { start, end }; node.request = { ...(node.request || {}), selection: { start, end } }; markDirty(); },
    get selection() { return node.selection || { start: String(node.props.value ?? "").length, end: String(node.props.value ?? "").length }; },
    clear() { node.props.value = ""; markDirty(); },
    measure() { return Promise.resolve(node.bounds || { origin: { x: 0, y: 0 }, size: { width: 0, height: 0 } }); },
    get bounds() { return node.bounds; },
    node,
  };
  refs.set(node, r);
  return r;
}
