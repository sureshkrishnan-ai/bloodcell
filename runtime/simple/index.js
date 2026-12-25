// Bloodcell JS runtime: the TSX surface (signal, mount, View, Text, Each, If) running in QuickJS.
// Each change re-renders the app into a flat list of native widgets (key, kind, parent, text, hint, handler);
// Blood's engine (cell.blood) turns that list into GTK widgets and only touches what changed.
//
// signal(): a value plus .set/.update. Signals belong to the place they are created in the render (call order),
// so a component keeps its signals across renders. Create them at the top of a component, not inside if/loops.

const KIND = { Button: 1, Text: 2, Input: 3, Column: 4, Row: 5, Pressable: 6 };

let root = null;
const slots = [];
let slot = 0;
let handlers = new Map();
let lines = [];

export function signal(initial) {
  const i = slot++;
  if (!(i in slots)) {
    const cell = { value: initial };
    const get = () => cell.value;
    get.set = (v) => { cell.value = v; };
    get.update = (f) => { cell.value = f(cell.value); };
    slots[i] = get;
  }
  return slots[i];
}

export const View = "View";
export const Text = "Text";
export const Input = "Input";
export const Fragment = "Fragment";

/** <Each of={list}>{(item, index) => ...}</Each>: item and index are getters, item() and index(). */
export function Each(props) {
  const f = Array.isArray(props.children) ? props.children[0] : props.children;
  return (props.of || []).map((x, i) => f(() => x, () => i));
}

/** <If when={cond}>...</If> (optional fallback={...}). */
export function If(props) {
  const c = typeof props.when === "function" ? props.when() : props.when;
  return c ? props.children : (props.fallback ?? null);
}

export function mount(App) { root = App; }

function clean(s) { return String(s).replace(/\t/g, " ").replace(/\n/g, "\r"); }

function textOf(children) {
  if (children == null || children === false || children === true) return "";
  if (Array.isArray(children)) return children.map(textOf).join("");
  if (typeof children === "function") return textOf(children());
  if (typeof children === "object") {
    if (children.type === "Text" || children.type === "Fragment") return textOf(children.props.children);
    if (typeof children.type === "function") return textOf(children.type(children.props || {}));
    return "";
  }
  return String(children);
}

/** style={{ gap: 8, backgroundColor: "#333" }} (or an array of them) -> "gap:8;backgroundColor:#333". */
function styleOf(style) {
  if (!style) return "";
  if (Array.isArray(style)) style = Object.assign({}, ...style.filter(Boolean));
  return Object.entries(style)
    .filter(([, v]) => v != null && v !== false)
    .map(([k, v]) => `${k}:${String(v).replace(/[;\t\n]/g, " ")}`)
    .join(";");
}

function emit(key, kind, parent, text, hint, handler, style) {
  lines.push([key, kind, parent, clean(text), clean(hint), handler ? "1" : "", styleOf(style)].join("\t"));
}

function walk(node, parent, path) {
  if (node == null || node === false || node === true) return;
  if (Array.isArray(node)) { node.forEach((n, i) => walk(n, parent, `${path}.${n && n.key != null ? "k" + n.key : i}`)); return; }
  if (typeof node === "function") { walk(node(), parent, path); return; }
  if (typeof node !== "object") { emit(path, KIND.Text, parent, String(node), "", false, null); return; }
  const props = node.props || {};
  const key = node.key != null ? `${path}#${node.key}` : path;
  if (typeof node.type === "function") { walk(node.type(props), parent, key); return; }
  switch (node.type) {
    case "Fragment": walk(props.children, parent, key); return;
    case "Text": emit(key, KIND.Text, parent, textOf(props.children), "", false, props.style); return;
    case "Input":
      if (props.onChange) handlers.set(key, { change: props.onChange });
      emit(key, KIND.Input, parent, props.value ?? "", props.placeholder ?? "", !!props.onChange, props.style);
      return;
    case "View": {
      const row = (props.style && props.style.flexDirection === "row");
      const kind = props.onPress ? KIND.Pressable : row ? KIND.Row : KIND.Column;
      if (props.onPress) handlers.set(key, { press: props.onPress });
      emit(key, kind, parent, "", "", !!props.onPress, props.style);
      walk([].concat(props.children ?? []), key, key);
      return;
    }
    default: throw new Error(`Bloodcell: unknown component <${node.type}>`);
  }
}

/** Called by Blood: renders the app, returns one line per native widget. */
function frame() {
  slot = 0;
  handlers = new Map();
  lines = [];
  if (root) walk({ type: root, props: {}, key: null }, "", "r");
  return lines.join("\n");
}

/** Called by Blood: the user pressed / typed in the widget with this key. */
function press(key) { const h = handlers.get(key); if (h && h.press) h.press(); }
function change(key) { const h = handlers.get(key); if (h && h.change) h.change(globalThis.__cell_input ?? ""); }

globalThis.__cell = { frame, press, change };
