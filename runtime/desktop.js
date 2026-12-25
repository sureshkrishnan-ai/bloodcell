// `nsh/desktop`: the app's window and its menus. On Linux the application menu is drawn inside the window, as a
// bar along the top (menubar.js), as NSH's desktop runtime does.
import { requests, gap } from "./host.js";
import { signal } from "./core.js";

export const isAvailable = true;

/** The application menu the app set (null: none), read by the menu bar. */
export const appMenu = signal(null);
/** A context menu the app opened with Menu.popup: { items, x, y, resolve } (null: none). */
export const popupMenu = signal(null);

const windows = new Map();
export const Window = {
  get(name) {
    if (!windows.has(name)) windows.set(name, {
      set(o) { requests.push({ kind: "window", ...o }); },
      setBounds(b) { requests.push({ kind: "bounds", ...(b.size || {}) }); },
      close() { requests.push({ kind: "close" }); },
    });
    return windows.get(name);
  },
  open() { gap("Window.open: one window only"); return null; },
};

export const Menu = {
  setApplicationMenu(m) { appMenu.set(m && m.length ? m : null); },
  popup(items, at) {
    return new Promise((resolve) => popupMenu.set({ items: items || [], x: at?.x ?? 0, y: at?.y ?? 0, resolve }));
  },
};
