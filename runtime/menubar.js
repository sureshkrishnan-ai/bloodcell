// The application menu as a bar along the top of the window: each top menu is a pressable title; a press opens its
// items under it (an absolutely positioned panel), with shortcuts and check marks. Items run their onSelect.
import { computed, signal } from "./core.js";
import { append, bindProp, element, insert, prop, text } from "./rt.js";
import { appMenu } from "./desktop.js";
import { keymap } from "./index.js";
import { hostState } from "./core.js";

const open = signal(-1);            // index of the open top menu, -1: none
export const MENU_BAR_H = 27;

const dark = () => hostState.scheme() === "dark";
const C = {
  bar: () => (dark() ? "#202124" : "#f3f4f5"),
  text: () => (dark() ? "#f2f3f5" : "#1f2328"),
  muted: () => (dark() ? "#9aa0a8" : "#6b7280"),
  panel: () => (dark() ? "#3b3e44" : "#f6f7f8"),
  hover: () => (dark() ? "#4a4e55" : "#e4e6e9"),
  sep: () => (dark() ? "#ffffff1a" : "#1118271a"),
};

// a menu title's x: the bar's 8 pt padding plus the titles before it (about 7.2 pt a character + 20 pt padding)
function titleX(menus, i) {
  let x = 8;
  for (let k = 0; k < i; k++) x += Math.round(String(menus[k].label || "").length * 7.2) + 20;  // title + 2 x 10 padding
  return x;
}

function item(entry, close) {
  if (entry.type === "separator") {
    const s = element("view");
    bindProp(s, "style", () => ({ height: 1, marginVertical: 4, backgroundColor: C.sep() }));
    return s;
  }
  const label = entry.label ?? (entry.role === "quit" ? "Quit" : entry.role ?? "");
  const row = element("view");
  prop(row, "onPress", () => {
    close();
    if (entry.role === "quit") { globalThis.__cell.quit = true; return; }
    entry.onSelect?.();
  });
  bindProp(row, "style", () => ({ flexDirection: "row", alignItems: "center", height: 26, paddingHorizontal: 10, gap: 8, borderRadius: 6 }));
  bindProp(row, "hoverStyle", () => ({ backgroundColor: C.hover() }));
  const check = element("text");
  bindProp(check, "style", () => ({ width: 14, fontSize: 13, color: C.text() }));
  append(check, text(entry.checked ? "✓" : ""));
  const t = element("text");
  bindProp(t, "style", () => ({ flex: 1, fontSize: 13, color: entry.enabled === false ? C.muted() : C.text() }));
  append(t, text(label));
  append(row, check);
  append(row, t);
  if (entry.shortcut) {
    const k = element("text");
    bindProp(k, "style", () => ({ fontSize: 12, color: C.muted() }));
    append(k, text(keymap.label(entry.shortcut)));
    append(row, k);
  }
  return row;
}

/** The bar, or nothing when the app set no menu. Goes first in the window's column. */
export function MenuBar() {
  const menus = computed(() => appMenu() || []);
  const bar = element("view");
  bindProp(bar, "style", () => (menus().length ? { flexDirection: "row", alignItems: "center", height: 27, paddingHorizontal: 8, backgroundColor: C.bar() } : { display: "none" }));
  insert(bar, () => menus().map((m, i) => {
    const title = element("view");
    prop(title, "onPress", () => open.set(open() === i ? -1 : i));
    bindProp(title, "style", () => ({ height: 22, paddingHorizontal: 10, justifyContent: "center", borderRadius: 5, backgroundColor: open() === i ? C.hover() : "transparent" }));
    bindProp(title, "hoverStyle", () => ({ backgroundColor: C.hover() }));
    const t = element("text");
    bindProp(t, "style", () => ({ fontSize: 13, color: C.text() }));
    append(t, text(m.label ?? ""));
    append(title, t);
    return title;
  }));
  return bar;
}

/** The open menu's panel (absolutely placed under its title), and a full-window press catcher that closes it. */
export function MenuPanel() {
  const panel = element("view");
  const close = () => open.set(-1);
  bindProp(panel, "style", () => {
    const i = open(), menus = appMenu() || [];
    if (i < 0 || !menus[i]) return { display: "none" };
    return { position: "absolute", left: titleX(menus, i), top: 27, width: 240, padding: 4, borderRadius: 8,
      backgroundColor: C.panel(), borderWidth: 1, borderColor: C.sep(), boxShadow: "0 6px 18px rgba(0,0,0,0.35)" };
  });
  insert(panel, () => {
    const i = open(), menus = appMenu() || [];
    return i >= 0 && menus[i] ? (menus[i].submenu || []).map((e) => item(e, close)) : null;
  });
  return panel;
}

export function menuOpen() { return open() >= 0; }
export function closeMenu() { open.set(-1); }
