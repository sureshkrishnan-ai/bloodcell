# Generic look for the Bloodcell apps

The apps no longer use a red, dark-only look. They are light by default, follow the system's light/dark setting,
and every app has the same blue accent. Red is only for errors, losses and destructive actions.

This note is for the two apps that were being changed by other work at the time:

- `apps/ledgerline` (now a designer form)
- `bloodwork/projects/settings` (the real-Linux copy of Settings)

The other apps (notes, week, tasks, gauges, photos, weather, settings) and the toolkit already have the change (commit
"Generic look: light by default, follows the system, one blue accent").

## Palette

| token | light | dark |
|---|---|---|
| bg (window) | `#ffffff` | `#1c1c1e` |
| fg (text) | `#1d1d1f` | `#f5f5f7` |
| muted (captions) | `#636366` | `#a1a1a6` |
| field (inputs) | `#ececf0` | `#2c2c2e` |
| raised (buttons) | `#e3e3e8` | `#3a3a3c` |
| side (sidebar, bars) | `#f5f5f7` | `#232325` |
| card | `#f5f5f7` | `#2a2a2d` |
| sel (selected row) | `#e8e8ed` | `#313135` |
| hover | `#ececf0` | `#2f2f33` |
| line (dividers) | `#e3e3e8` | `#38383c` |
| grid (chart lines) | `#e5e5ea` | `#333337` |
| faint (dimmed text) | `#aeaeb2` | `#5c5c62` |
| tint (accent wash) | `#e3eefa` | `#14304f` |
| **accent** | **`#0066cc`** | **`#3b9bff`** |
| on_accent | `#ffffff` | `#001a3a` |
| good | `#1a7f37` | `#30d158` |
| bad (errors, losses, delete) | `#d70015` | `#ff6961` |
| warn | `#a05a00` | `#ffd60a` |
| chart series 0..4 | `#0066cc #c45500 #1a7f37 #8944ab #0f7b8a` | `#3b9bff #ff9f0a #30d158 #bf5af2 #64d2ff` |

Contrast (WCAG): white on `#0066cc` 5.57; `#0066cc` on white 5.57, on side 5.11, on sel 4.56; `#001a3a` on
`#3b9bff` 6.05; `#3b9bff` on dark bg 5.93, on dark card 4.99, on dark sel 4.51. muted is 4.87 or better on every
light surface and 4.54 or better on every dark one. good/bad/warn are each 4.5:1 or better on their background.

## How light/dark is chosen

- **Linux desktop**: `main` passes `cell.Theme.system()` (new, `src/app/scheme.blood`) to `cell.run_at` /
  `cell.run_themed` / `cell.run_sys`. It checks `CELL_SCHEME=light|dark` first, then the desktop portal
  (`busctl --user call org.freedesktop.portal.Desktop … org.freedesktop.portal.Settings ReadOne ss
  org.freedesktop.appearance color-scheme`: 1 = dark, 2 = light), then `gsettings get org.gnome.desktop.interface
  color-scheme`. If none of them answers, it uses light. This needs `std.sys.Process`: add `.Process` to the
  package's `caps` (`std.sys.Host` in `main` already provides it).
- **Android**: `MainActivity` appends `|dark` or `|light` (from `uiMode & UI_MODE_NIGHT_MASK`) to the env string;
  Bloodwork's `bloodgen_android` bridge starts each screen with `cell.Theme.dark()` or `cell.Theme.light()` to match.
- **Web**: the bridge (`bloodgen_web`) starts with `cell.Theme.light()`. To follow `prefers-color-scheme`, the
  page host has to pass it in: `tools/web/js/host.js` calls `open_surface(w, h, reduced)` and would need a
  4th argument `matchMedia('(prefers-color-scheme: dark)').matches`, and the BRIDGE's `open_surface` would need to
  start `r.screen` with `cell.Theme.dark()` when it is set. That file belongs to other work, so this part is not done.
- The app's view reads `ui.theme.dark` (what the host gave it) and calls `apply_look(mut ui)`. This sets the full
  app theme and returns the `Look` (surfaces and semantic colours) for that mode.

## The new `look.blood` (from `apps/common/look.blood.in`)

`apps/common/sync.sh` still writes it into all 8 apps. Running it replaces ledgerline's `look.blood` too, so apply
the ledgerline changes below **first** (the old `SIDE_BG`/`CARD_BG`/`SEL_BG`/`LINE`/`GOOD`/`BAD`/`WARN` consts
and `app_theme(accent, on_accent)` are gone). To refresh only one app:

```sh
sed "s/^namespace APPNS/namespace ledgerline/" apps/common/look.blood.in > apps/ledgerline/look.blood
```

The API:

```blood
pub fn app_theme(dark: bool) -> cell.Theme          // was app_theme(accent, on_accent)
pub struct Look { side card sel hover line grid faint tint accent on_accent fg muted good bad warn: str, dark: bool }
pub fn look_of(dark: bool) -> Look
pub fn apply_look(mut ui: cell.Ui) -> Look           // ui.theme = app_theme(ui.theme.dark); returns look_of(...)
pub fn series_colour(dark: bool, i: i64) -> str      // chart series 0..4
```

Mechanical replacements in an app written with `cell.Ui`:

| old | new |
|---|---|
| `const ACCENT: str = "#…"` | delete it |
| `ui.theme = app_theme(ACCENT, "#…")` | `let lk = apply_look(mut ui)` |
| in each helper that draws | first line: `let lk = look_of(ui.theme.dark)` (name it `lk`: many loops use `k`) |
| `SIDE_BG` / `CARD_BG` / `SEL_BG` / `LINE` | `lk.side.clone()` / `lk.card.clone()` / `lk.sel.clone()` / `lk.line.clone()` |
| `GOOD` / `BAD` / `WARN` | `lk.good.clone()` / `lk.bad.clone()` / `lk.warn.clone()` |
| `ui.style("color", ACCENT)` | `ui.style("color", lk.accent.clone())` |
| `cls: "hover:bg-[#222226]"` (any hex) | `cls: "hover:bg-[${lk.hover}]"` |
| `"#141416"`, `"#0c0c0e"` (bars) | `lk.side.clone()` |
| grey text hexes (`"#7a7a82"`, `"#8a8a92"`, `"#77777f"`) | `lk.muted.clone()` |
| chart grid hexes (`"#24242a"`, `"#26262a"`) | `lk.grid.clone()` |
| `"#ffffff"` text on a dark card | `lk.fg.clone()` |
| a Paint helper | pass `lk.clone()` in as a `Look` parameter |
| `cell.Theme.dark()` / `cell.run(title, w, h, s)` in `main` | `cell.Theme.system()` / `cell.run_themed(title, w, h, cell.Theme.system(), s)` |
| package `caps: [.Fs, .Env, .Clock]` | `caps: [.Fs, .Env, .Clock, .Process]` |

## `bloodwork/projects/settings`

Apply the same changes as `bloodcell/apps/settings/main.blood` in the commit (`git -C ~/Desktop/RnD/bloodcell show
HEAD -- apps/settings/main.blood` shows them all). In short:

1. Refresh `look.blood` from `look.blood.in` (the sed above with `namespace settings`).
2. `Prefs.look` default `0` → `2`, documented `0 dark, 1 light, 2 automatic`.
3. Replace the `ACCENTS` const and `theme_of` with this. The keys stay the same, so saved files still load. Blue is
   the default, and red stays one of the choices:

```blood
const ACCENTS: [str; 7] = ["#0a84ff", "#30d158", "#ff9f0a", "#ff453a", "#bf5af2", "#ff375f", "#64d2ff"]
const ACCENTS_LIGHT: [str; 7] = ["#0066cc", "#1a7f37", "#b25000", "#d70015", "#8944ab", "#c2185b", "#0f7b8a"]
const ACCENTS_DARK: [str; 7] = ["#3b9bff", "#30d158", "#ff9f0a", "#ff6961", "#bf5af2", "#ff6482", "#64d2ff"]

pub fn dark_of(p: Prefs, sys_dark: bool) -> bool { if p.look == 0 { true } else if p.look == 1 { false } else { sys_dark } }

pub fn theme_of(p: Prefs, sys_dark: bool) -> cell.Theme {
    let dark = dark_of(p, sys_dark)
    let t = app_theme(dark)
    let k = accent_index(p.accent)
    if k > 0 {
        t.accent = if dark { ACCENTS_DARK[k.to_u64()].clone() } else { ACCENTS_LIGHT[k.to_u64()].clone() }
        t.on_accent = if dark { "#111113" } else { "#ffffff" }
    }
    t
}

pub fn accent_index(key: str) -> i64 {
    for k in 0..7u64 { if ACCENTS[k] == key { return k.to_i64() } }
    0
}
```

4. At the top of `view`, keep the system's mode in the memo, because the app's own theme replaces the host's:

```blood
let sys = ui.memo.lookup("settings.sys_dark") ?? (if ui.theme.dark { "1" } else { "0" })
ui.memo.insert("settings.sys_dark", sys.clone())
ui.theme = if s.live { sys_theme(s.sys) } else { theme_of(s.cur, sys == "1") }
let lk = look_of(ui.theme.dark)
```

   `syspages.blood` `sys_theme`: build it with `app_theme(dark)` and set only `accent` (GNOME accent colours are
   mid-tones, so use `on_accent` `#ffffff` in light mode and `#111113` in dark mode). Do not use the hand-written
   light `cell.Theme { bg: "#f5f5f7", … }`.
5. Theme segmented: `ui.segmented("look", "Automatic\nLight\nDark", 2 - p.look)` with caption "Automatic follows
   the system's light or dark setting.". In `on`, `s.cur.look = 2 - e.index`.
6. Replace `let light = …` / `if light { "#ebebef" } else { SIDE_BG }` with `lk.side`. `group(…, light, …)` takes
   a `card: str` (`look_of(ui.theme.dark).card`). The nav rows use `bg: if on { lk.sel.clone() } else { "" }` and
   `cls: "hover:bg-[${lk.hover}]"`, and the icon colour is `ui.theme.accent`. Do the same for the `hover:bg-[#2a2a2e]`
   in `syspages.blood`. The save bar uses `bg: side` with `let side = look_of(ui.theme.dark).side` worked out first.
7. Accent swatches show `ACCENTS_LIGHT[k]` or `ACCENTS_DARK[k]` for the current mode. The chosen swatch has ring
   `#1d1d1f` (light) or `#f5f5f7` (dark), and the tick is `#ffffff` (light) or `#111113` (dark). Do the same for
   the GNOME swatches.
8. `main`: `cell.run_sys("Settings", ww, wh, cell.Theme.system(), s, now)` in both branches. The `.Process` cap is
   already there.
9. Test (copy from bloodcell's settings): "the theme: automatic follows the system; blue is the default accent, red
   one of the choices".

## `apps/ledgerline` (designer form)

The form is static, so its colours are written into `main_form.form` and `gen/`. It has no light/dark switch yet.
The colours below are what is left once it uses the generic look.

1. **Bloodwork designer defaults** (`bloodwork/ide/src/bloodwork_ide`). The red `#dc1f3a` is the default accent of
   new components. Change it to `#0066cc` in:
   - `bloodgen.py` lines with `'#dc1f3a'` (button/toggle/tabs/slider/radio accent, data_table selection, empty
     state, command palette, dialog).
   - `bloodcell_more.py` (`_p(... "#dc1f3a" ...)` defaults).
   - `bloodcli.py` (designer previews).
   - `about.py` is the IDE's own heading, not an app, so leave it.
2. **The form, light** (`main_form.form`, then regenerate `gen/`). Map:

   | now | light |
   |---|---|
   | form `color` `#101012` | `#ffffff` |
   | `#17171a` (panels), `#1c1c1f`, `#141416` | `#f5f5f7` |
   | `#2e2e33`, `#3a3a3f` | `#e3e3e8` |
   | `#2a2a2e` (selected row) | `#e8e8ed` |
   | text `#f2f2f4` | `#1d1d1f` |
   | text `#9a9aa2` | `#636366` |
   | `#30d158` (up / good) | `#1a7f37` |
   | `#ff453a` (down / loss / error) | `#d70015` |
   | `#06210f` (good wash) | `#ddf1e3` |
   | accent (`#dc1f3a` in gen) | `#0066cc` |

3. **`main_form.blood`**. Replace `GREEN`/`RED` with the look:
   `fn up_colour(v: f64) -> str { if v < 0.0 { "#d70015" } else { "#1a7f37" } }`. Better is
   `look_of(dark).bad/.good` once the form knows its mode. Chart:
   `plot_grid(…, "#e5e5ea", "#636366", 2)`, tick `"#aeaeb2"`, area
   `if chg < 0.0 { "#fde2e2" } else { "#ddf1e3" }`, labels `"#636366"`. Selected watch row `"#e8e8ed"`; update the
   test that asserts `pnl_row3_color == "#2a2a2e"`.
4. **Follow the system** (optional, the same as the other apps). `main.blood`:
   `cell.run_themed(MAIN_FORM_CAPTION, MAIN_FORM_W, MAIN_FORM_H, cell.Theme.system(), f)` and `.Process` in caps.
   The form's code would then pick the palette above or the dark one (`look_of(ui.theme.dark)`). This needs the
   designer to let a form use theme tokens instead of fixed hexes, which is a bigger change.
