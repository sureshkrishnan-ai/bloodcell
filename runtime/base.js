// `nsh/base`: Select, Scrollbar, Input (by name; compiled apps mostly use the "input" element directly).
import { computed, makeNode, signal } from "./core.js";
import { append, bindProp, element, insert, prop, spread, text } from "./rt.js";
import { hostState } from "./core.js";

export function Input(props) { const n = makeNode("input"); spread(n, props); return n; }

/** Scrollbars: Bloodcell's scroll views draw their own. */
export function Scrollbar() { return null; }
Scrollbar.setTheme = () => {};   // the classic look's scrollbar theme: not used here

const dark = () => hostState.scheme() === "dark";
const K = {
  field: () => (dark() ? "#ffffff0d" : "#2730380d"),
  border: () => (dark() ? "#ffffff1c" : "#2730381f"),
  text: () => (dark() ? "#f2f3f5" : "#1f2328"),
  muted: () => (dark() ? "#9aa0a8" : "#6b7280"),
  panel: () => (dark() ? "#43464c" : "#f6f7f8"),
  hover: () => (dark() ? "#ffffff14" : "#1118270f"),
  accent: () => (dark() ? "#5b8cc8" : "#2f6fd0"),
};

/** A select like NSH's: `items` ({ value, title }), controlled `value`, `onChange({ value })`; a trigger as wide as
 * its place showing the chosen item's title with a chevron at the end, and a list over the content under it
 * (the content does not move). `searchable` adds a search field to the list. */
export function Select(props) {
  const open = signal(false);
  const query = signal("");
  const items = () => (props.items || props.entries || props.options || []).map((e) =>
    typeof e === "object" ? { value: String(e.value ?? e.id ?? e.title), title: String(e.title ?? e.label ?? e.value), disabled: !!e.disabled }
      : { value: String(e), title: String(e), disabled: false });
  const chosen = computed(() => items().find((x) => x.value === String(props.value ?? props.defaultValue ?? "")));
  const shown = computed(() => { const q = query().toLowerCase(); return q ? items().filter((x) => x.title.toLowerCase().includes(q)) : items(); });

  const box = element("view");
  bindProp(box, "style", () => ({ ...(props.style || {}) }));
  const trigger = element("view");
  prop(trigger, "onPress", () => { if (!props.disabled) { query.set(""); open.set(!open()); } });
  bindProp(trigger, "style", () => ({ flexDirection: "row", alignItems: "center", height: 32, paddingHorizontal: 10, gap: 6,
    borderRadius: 8, backgroundColor: K.field(), borderWidth: 1, borderColor: K.border(), opacity: props.disabled ? 0.5 : 1 }));
  const label = element("text");
  bindProp(label, "style", () => ({ flex: 1, fontSize: 14, color: chosen() ? K.text() : K.muted(), numberOfLines: 1 }));
  insert(label, () => (chosen() ? chosen().title : props.placeholder ?? ""));
  const chevron = element("text");
  bindProp(chevron, "style", () => ({ fontSize: 12, color: K.muted() }));
  append(chevron, text("⌄"));
  append(trigger, label);
  append(trigger, chevron);
  append(box, trigger);

  const list = element("view");
  bindProp(list, "style", () => (open() ? { position: "absolute", top: 36, left: 0, right: 0, padding: 4, gap: 2, borderRadius: 8,
    backgroundColor: K.panel(), borderWidth: 1, borderColor: K.border(), boxShadow: "0 8px 22px rgba(0,0,0,0.35)" } : { display: "none" }));
  insert(list, () => {
    if (!open()) return null;
    const out = [];
    if (props.searchable) {
      const s = element("input");
      bindProp(s, "value", () => query());
      prop(s, "placeholder", props.searchPlaceholder ?? "Search");
      prop(s, "onChange", ({ value }) => query.set(value));
      prop(s, "style", { height: 30, paddingHorizontal: 8, borderRadius: 6, backgroundColor: K.field(), fontSize: 13 });
      out.push(s);
    }
    const sc = element("scroll");
    prop(sc, "style", { maxHeight: 280 });
    insert(sc, () => shown().map((e) => {
      const row = element("view");
      prop(row, "onPress", () => { if (e.disabled) return; open.set(false); props.onChange?.({ value: e.value }); props.onSelect?.(e.value); });
      bindProp(row, "style", () => ({ flexDirection: "row", alignItems: "center", height: 28, paddingHorizontal: 8, borderRadius: 6,
        backgroundColor: chosen() && chosen().value === e.value ? K.hover() : "transparent", opacity: e.disabled ? 0.5 : 1 }));
      prop(row, "hoverStyle", { backgroundColor: K.hover() });
      const t = element("text");
      bindProp(t, "style", () => ({ flex: 1, fontSize: 13, color: chosen() && chosen().value === e.value ? K.accent() : K.text() }));
      append(t, text(e.title));
      append(row, t);
      return row;
    }));
    out.push(sc);
    return out;
  });
  append(box, list);
  return box;
}

// ---- native widgets: the core's checkbox / switch / slider / progress elements (the host draws them; Android
// uses its own CheckBox, Switch, SeekBar, ProgressBar). NSH's prop names.

const on = (props) => !!(props.value ?? props.checked);

/** `value` (or `checked`), `onValueChange(on)` (or `onChange({ value })`), `disabled`. */
export function Switch(props) { return toggle("switch", props); }

/** `checked` (or `value`), `onChange({ value })` (or `onValueChange(on)`), `disabled`. */
export function Checkbox(props) { return toggle("checkbox", props); }

function toggle(tag, props) {
  const n = makeNode(tag);
  bindProp(n, "checked", () => (on(props) ? "true" : "false"));
  bindProp(n, "disabled", () => (props.disabled ? "true" : "false"));
  bindProp(n, "style", () => ({ ...(props.trackColor ? { backgroundColor: props.trackColor } : {}),
    ...(props.tintColor || props.color ? { tintColor: props.tintColor || props.color } : {}), ...(props.style || {}) }));
  prop(n, "onPress", () => {
    if (props.disabled) return;
    const next = !on(props);
    props.onValueChange?.(next);
    props.onChange?.({ value: next });
  });
  return n;
}

/** A radio button: `selected` (or `checked`), `onPress`, `label`, `disabled`. */
export function RadioButton(props) {
  const n = makeNode("radio");
  bindProp(n, "checked", () => (props.selected ?? props.checked ? "true" : "false"));
  bindProp(n, "disabled", () => (props.disabled ? "true" : "false"));
  bindProp(n, "style", () => ({ ...(props.color ? { tintColor: props.color } : {}), ...(props.style || {}) }));
  prop(n, "onPress", () => { if (!props.disabled) props.onPress?.(); });
  if (props.label == null) return n;
  const row = element("view");
  prop(row, "style", { flexDirection: "row", alignItems: "center", gap: 10 });
  prop(row, "onPress", () => { if (!props.disabled) props.onPress?.(); });
  const t = element("text");
  bindProp(t, "style", () => ({ color: K.text(), fontSize: 14 }));
  append(t, text(String(props.label)));
  append(row, n);
  append(row, t);
  return row;
}

/** A group of radio buttons: `items` ({ value, label }), `value`, `onChange({ value })`, `gap`, `horizontal`. */
export function RadioGroup(props) {
  const box = element("view");
  bindProp(box, "style", () => ({ flexDirection: props.horizontal ? "row" : "column", gap: props.gap ?? 8, ...(props.style || {}) }));
  insert(box, () => (props.items || []).map((it) => RadioButton({
    label: it.label ?? String(it.value), selected: String(it.value) === String(props.value), disabled: it.disabled,
    onPress: () => props.onChange?.({ value: it.value }),
  })));
  return box;
}

/** `value`, `min` (0), `max` (1), `step`, `onChange({ value })` / `onValueChange(value)` while it moves. */
export function Slider(props) {
  const n = makeNode("slider");
  bindProp(n, "value", () => String(props.value ?? props.min ?? 0));
  bindProp(n, "min", () => String(props.min ?? 0));
  bindProp(n, "max", () => String(props.max ?? 1));
  bindProp(n, "disabled", () => (props.disabled ? "true" : "false"));
  bindProp(n, "style", () => ({ ...(props.tintColor ? { tintColor: props.tintColor } : {}), ...(props.style || {}) }));
  prop(n, "onChange", ({ value }) => {
    let v = Number(value);
    if (props.step) v = Math.round((v - (props.min ?? 0)) / props.step) * props.step + (props.min ?? 0);
    props.onValueChange?.(v);
    props.onChange?.({ value: v });
  });
  return n;
}

/** `value` 0..1 (or `progress`). */
export function ProgressBar(props) {
  const n = makeNode("progress");
  bindProp(n, "value", () => String(props.value ?? props.progress ?? 0));
  bindProp(n, "style", () => ({ ...(props.color ? { tintColor: props.color } : {}), ...(props.style || {}) }));
  return n;
}

/** A button: `title` or children, `onPress`, `disabled`, `variant` ("primary" fills it with the accent). */
export function Button(props) {
  const n = makeNode("view");
  bindProp(n, "style", () => ({ height: 34, paddingHorizontal: 14, borderRadius: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: props.variant === "primary" ? K.accent() : K.field(), borderWidth: props.variant === "primary" ? 0 : 1,
    borderColor: K.border(), opacity: props.disabled ? 0.5 : 1, ...(props.style || {}) }));
  prop(n, "hoverStyle", { opacity: 0.9 });
  prop(n, "onPress", () => { if (!props.disabled) props.onPress?.(); });
  if (props.title != null) {
    const t = element("text");
    bindProp(t, "style", () => ({ color: props.variant === "primary" ? "#ffffff" : K.text(), fontSize: 14, fontWeight: "600" }));
    append(t, text(String(props.title)));
    append(n, t);
  } else if (props.children != null) {
    insert(n, props.children);
  }
  return n;
}

/** Tabs: `items` ({ value, title } or strings), `value`, `onChange({ value })`. */
export function Tabs(props) {
  const box = element("view");
  bindProp(box, "style", () => ({ flexDirection: "row", borderColor: K.border(), ...(props.style || {}) }));
  insert(box, () => (props.items || []).map((e) => {
    const it = typeof e === "object" ? e : { value: e, title: String(e) };
    const on = String(it.value) === String(props.value);
    const tab = element("view");
    prop(tab, "style", { paddingHorizontal: 14, height: 36, justifyContent: "center", alignItems: "center" });
    prop(tab, "onPress", () => props.onChange?.({ value: it.value }));
    const t = element("text");
    prop(t, "style", { color: on ? K.text() : K.muted(), fontSize: 14, fontWeight: on ? "600" : "400" });
    append(t, text(String(it.title ?? it.value)));
    append(tab, t);
    if (on) {
      const line = element("view");
      prop(line, "style", { position: "absolute", left: 8, right: 8, bottom: 0, height: 2, borderRadius: 1, backgroundColor: K.accent() });
      append(tab, line);
    }
    return tab;
  }));
  return box;
}

/** A toggle button: `value` (down), `onValueChange(on)`, `title`. */
export function ToggleButton(props) {
  return Button({ ...props, variant: props.value ? "primary" : undefined, onPress: () => props.onValueChange?.(!props.value) });
}

// ---- more of NSH's base components (CrabOS apps use them; docs/TSX.md lists what is covered)

/** A number field with − and +: `value` (number | null), `min`, `max`, `step`, `onChange({ value })`. */
export function NumberInput(props) {
  const row = element("view");
  bindProp(row, "style", () => ({ flexDirection: "row", alignItems: "center", gap: 4, opacity: props.disabled ? 0.5 : 1, ...(props.style || {}) }));
  const own = signal(props.defaultValue ?? null);
  const cur = () => (props.value !== undefined ? props.value : own());
  const clamp = (v) => (v == null ? v : Math.min(props.max ?? Infinity, Math.max(props.min ?? -Infinity, v)));
  const setTo = (v) => { v = clamp(v); own.set(v); props.onChange?.({ value: v }); };
  const btn = (label, d) => {
    const b = element("view");
    bindProp(b, "style", () => ({ width: 30, height: 30, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: K.field(), ...(d < 0 ? props.decrementButtonStyle : props.incrementButtonStyle) }));
    prop(b, "hoverStyle", { backgroundColor: K.hover() });
    prop(b, "onPress", () => { if (!props.disabled && !props.readonly) setTo((cur() ?? 0) + d * (props.step > 0 ? props.step : 1)); });
    const t = element("text");
    bindProp(t, "style", () => ({ color: K.text(), fontSize: 16 }));
    append(t, text(label));
    append(b, t);
    return b;
  };
  const field = element("input");
  bindProp(field, "value", () => (cur() == null ? "" : String(cur())));
  prop(field, "placeholder", props.placeholder ?? "");
  bindProp(field, "style", () => ({ width: 64, height: 30, paddingHorizontal: 6, borderRadius: 6, backgroundColor: K.field(), color: K.text(), textAlign: "center", ...(props.inputStyle || {}) }));
  prop(field, "onChange", ({ value }) => { const t = value.trim(); if (t === "") setTo(null); else if (isFinite(+t)) { own.set(+t); props.onChange?.({ value: +t }); } });
  prop(field, "onSubmit", () => props.onSubmit?.({ value: cur() }));
  if (props.controlsRight) { append(row, field); append(row, btn("−", -1)); append(row, btn("+", 1)); }
  else { append(row, btn("−", -1)); append(row, field); append(row, btn("+", 1)); }
  return row;
}

/** A progress bar: `value` 0..100 (NSH's Progress), `indeterminate`. */
export function Progress(props) {
  const n = makeNode("progress");
  bindProp(n, "value", () => String(props.indeterminate ? 0.3 : Math.max(0, Math.min(1, (props.value ?? 0) / 100))));
  bindProp(n, "style", () => ({ ...(props.trackStyle || {}), ...(props.style || {}) }));
  return n;
}

/** Text the user can select (NSH's TextView): a text here. */
export function TextView(props) {
  const t = element("text");
  bindProp(t, "style", () => ({ color: K.text(), ...(props.style || {}) }));
  insert(t, () => props.children ?? props.text ?? props.value ?? "");
  return t;
}

/** A modal over the window while `open`: a dim backdrop (a press on it calls onClose / onCancel) and the
 * children in a centred panel (NSH's Dialog / AlertDialog; `sheet` puts it at the bottom). */
function modal(props, sheet) {
  const box = element("view");
  bindProp(box, "style", () => (props.open ? { position: "absolute", left: 0, top: 0, right: 0, bottom: 0, alignItems: "center",
    justifyContent: sheet ? "flex-end" : "center" } : { display: "none" }));
  insert(box, () => {
    if (!props.open) return null;
    const dim = element("view");
    prop(dim, "style", { position: "absolute", left: 0, top: 0, right: 0, bottom: 0, backgroundColor: "#00000059" });
    prop(dim, "onPress", () => { props.onCancel?.(); props.onClose?.(); });
    const panel = element("view");
    bindProp(panel, "style", () => ({ minWidth: 300, maxWidth: 520, padding: 20, gap: 12, borderRadius: sheet ? 0 : 14,
      backgroundColor: K.panel(), borderWidth: 1, borderColor: K.border(), ...(props.popupStyle || {}), ...(props.style || {}) }));
    insert(panel, () => props.children);
    return [dim, panel];
  });
  return box;
}
export function Dialog(props) { return modal(props, false); }
export function AlertDialog(props) { return modal(props, false); }
export function Sheet(props) { return modal(props, true); }

/** A menu row: children, `onSelect`, `disabled`, `checked`. */
export function MenuItem(props) {
  const row = element("view");
  bindProp(row, "style", () => ({ flexDirection: "row", alignItems: "center", gap: 8, height: 30, paddingHorizontal: 10, borderRadius: 6, opacity: props.disabled ? 0.5 : 1, ...(props.style || {}) }));
  prop(row, "hoverStyle", { backgroundColor: K.hover() });
  prop(row, "onPress", () => { if (!props.disabled) { props.onSelect?.(); props.onPress?.(); } });
  if (props.checked) { const c = element("text"); prop(c, "style", { color: K.accent(), fontSize: 13 }); append(c, text("✓")); append(row, c); }
  const t = element("text");
  bindProp(t, "style", () => ({ color: K.text(), fontSize: 13 }));
  insert(t, () => props.children ?? props.title ?? "");
  append(row, t);
  return row;
}
export function MenuSeparator() { const n = element("view"); prop(n, "style", { height: 1, marginVertical: 4, backgroundColor: "#8888884d" }); return n; }

/** A context menu: its trigger (the first child, or `trigger`) opens the items (MenuItem children) on a right
 * click / long press, in a panel under it; a press on an item or outside closes it. */
export function ContextMenu(props) {
  const open = signal(false);
  const box = element("view");
  bindProp(box, "style", () => ({ ...(props.style || {}) }));
  const kids = () => { const c = props.children; return Array.isArray(c) ? c : c == null ? [] : [c]; };
  const trig = element("view");
  prop(trig, "onContextMenu", () => open.set(true));
  prop(trig, "onLongPress", () => open.set(true));
  insert(trig, () => props.trigger ?? kids()[0]);
  append(box, trig);
  const panel = element("view");
  bindProp(panel, "style", () => (open() || props.open ? { position: "absolute", top: "100%", left: 0, minWidth: 180, padding: 4, borderRadius: 8,
    backgroundColor: K.panel(), borderWidth: 1, borderColor: K.border() } : { display: "none" }));
  prop(panel, "onPress", () => { open.set(false); props.onOpenChange?.(false); });
  insert(panel, () => (open() || props.open ? (props.trigger ? kids() : kids().slice(1)) : null));
  append(box, panel);
  return box;
}
