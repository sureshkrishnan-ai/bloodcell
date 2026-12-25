# Turning an app into a form project

Bloodwork's designer (F12, the Design tab) edits `.form` files. An app written only with `cell.Ui` has no form, so
F12 has nothing to show. Ledgerline is the first app converted; the other apps (notes, week, tasks, gauges,
settings, photos, weather) can follow the same steps.

## What a form app is made of

| File | Who writes it | What it holds |
|---|---|---|
| `main_form.form` | the designer (JSON) | the controls, where they sit, their properties and which handler each event calls |
| `main_form.blood` | you | `MainFormData` (your state), the handlers, a `refresh` function, tests |
| `gen/main_form.gen.blood`, `gen/main_form.host.gen.blood` | the designer, on every save | the `MainForm` struct, its screen as `cell.FormOps`, presses and edits to handlers, the window. Never edit them. |
| `main.blood` | you | `main`: reads files (the clock, a saved state), then `cell.run(MAIN_FORM_CAPTION, MAIN_FORM_W, MAIN_FORM_H, f)` |
| the model (`market.blood` in Ledgerline) | you | unchanged: plain Blood, no UI |

## Steps

1. **Keep the model.** Logic and its tests stay as they are. Only the screen code (`impl cell.App`, `view`, `on`) goes.
2. **Lay the screen out as controls** at a fixed form size (Ledgerline: 1280 x 800, the desktop look). Use palette
   components only; Panels are containers (children's bounds are relative to the panel):
   - text and numbers: Label (its text `frmMain.x`, its colour `frmMain.x_color` at run time), StatusBadge, Kbd
   - inputs: SearchBox, Input, NumberInput, Segmented, Tabs, Chip, Toggle (its text `frmMain.x_caption`)
   - cards and selected rows: Panel with OnClick (its fill `frmMain.x_color` at run time)
   - drawings (a price chart): Canvas (PaintBox): `frmMain.cv = <cell.Paint>.ops()`
   - tables: DataTable (`_columns`, `_rows`: tab-separated cells, a line a row)
   - small charts in rows: Sparkline (values and `_color`)
   - overlays: CommandPalette, Dialog, Toast, EmptyState
   - non-visual (the tray): Timer (OnTimer: live data), Action (Shortcut `mod+b`, OnExecute: keyboard commands)
3. **Lists with rich rows become fixed slots** (Delphi's TDBCtrlGrid way): N row Panels, each with its labels and
   sparkline; the code fills slot k from item k and hides the slots past the end (`pnl_rowK_visible`). Each slot's
   OnClick handler calls one shared function with its index (`pick_row(mut frmMain, k)`).
4. **Write `refresh(mut frmMain)`** in the unit: it copies the state (`frmMain.data`) onto the controls, as a
   `view` did. Every handler changes `frmMain.data` and ends with `refresh(mut frmMain)`. OnCreate
   (`main_form_create`) and `main` call it once.
5. **Files:** handlers cannot touch the disk. Save with `frmMain.save_file(path, text)` (the desktop host writes it
   when it changes); load in `main` before `cell.run`.
6. **Time:** `main` reads the clock and puts it in `frmMain.data` before `cell.run`.
7. **Tests:** test through the form: `let f = main_form_new()`, call handlers (`act_next_execute(mut f)`), assert
   on the fields (`f.lbl_sym == "AURA"`).
8. **Write the .form** in the designer, or with a small script for many repeated slots (Ledgerline's was made by a
   script, then opened and saved in the designer). Save once in the designer: it writes `gen/` and adds a stub for
   every bound handler the unit lacks.

## Build

`apps/build.sh <app> linux|web` finds `main_form.form` when `main.blood` has no `impl cell.App` and writes `gen/`
first. Web uses Bloodwork's `bloodgen_web.generate_form` (the page starts from `main_form_new()`).
Android: the form is laid out for the desktop size; a phone needs its own form (see the Ledgerline README).

## Limits found on the way

- Form layouts are absolute: one form per window size. The code apps' responsive phone layout is not carried over.
- `Paint.text` has one weight (no bold), so rows with bold text use real controls, not a canvas.
- Actions are keyboard-only (Linux and web); Android has no shortcuts.
- Colours are fixed in the form: use the generic look's light palette (common/GENERIC_LOOK.md: white window,
  `#f5f5f7` side bars and cards, `#0066cc` accent, `#1a7f37` gains, `#d70015` losses and errors only). A form does
  not follow the system's dark mode yet (that needs theme colours in the designer).
- Blood's `@derive(std.Json)` refuses structs of ~500 fields; a form that big (Ledgerline: 168 controls) gets no
  derive on its struct (the desktop and the web do not need it).
