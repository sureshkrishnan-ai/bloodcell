# Examples

The examples are small and each shows a few things; for complete apps (data, several screens, phone layouts) see the [Apps gallery](apps.html).

## Counter (Blood code)

`examples/counter`: a `cell.App` written by hand. It shows tabs, a title, buttons in a row with a spacer, a text box,
a number, a switch, a check box, a slider and a progress bar following it, a toggle, and a list.

```sh
cd bloodcell/examples/counter
blood build -o counter
./counter
```

| What to look at | Where |
|---|---|
| the state with defaults | `pub struct Counter` |
| the whole screen from the state | `fn view` |
| every event | `fn on`: `pressed`, `changed`, `chosen` |
| capabilities | `main`: `provide { std.sys.SystemFs } { provide { ui.WindowHost } { … } }` |
| the package | `package.blood`: `caps: [.Fs]`, the `ui` and `cell` dependencies |


<figure class="shot mid"><img src="assets/shots/platforms/web-counter.webp" width="600" height="500" alt="Counter in the browser." loading="lazy"><figcaption>Counter in the browser.</figcaption></figure>

## Showcase (Blood code)

`examples/showcase`: the batch-2 components in one scrolling `cell.Ui` screen: a nav bar, stats, a toolbar, line
and donut charts, an accordion, a toggle group, a combobox, a colour picker, a code field, a carousel, a popover,
markdown, a diff, a timeline, key caps, an avatar group, a skeleton, an empty state, a sheet and a command palette.

| What to look at | Where |
|---|---|
| a shortcut and a timer | `ui.shortcut("palette", "mod+k")`, `ui.every(1000)` with `e.ticked()` |
| a scrolling screen | `ui.scroll(cell.Layout { gap: 14.0, pad: 16.0 }) { … }` under the nav bar |
| overlays last | `ui.sheet(…)` and `ui.command_palette(…)` after the scroll |
| index back to text | `e.chosen("fruit")` and `e.chosen("cmd")` look the line up in the same items |

```sh
cd bloodcell/examples/showcase
blood build -o showcase && ./showcase
```


<figure class="shot mid"><img src="assets/shots/platforms/linux-showcase.webp" width="420" height="820" alt="Showcase on Linux." loading="lazy"><figcaption>Showcase on Linux.</figcaption></figure>

## Docshots (Blood code)

`examples/docshots`: one component at a time, centred on a plain background, for the pictures on the component
pages and the [Gallery](gallery.html). The bar at the top, `‹ 12/70 c-calendar ›`, steps through them; each page
is named after the component's doc page. Dialog, sheet and command palette open when you step onto them; press
one of their buttons (or the dim) to close them.

| What to look at | Where |
|---|---|
| the list of pages | `const PAGES` |
| one component per page, with sensible data | `fn shot` |
| a panel and a tooltip drawn with the designer's recipes | `ui.ops.panel(…)`, `ui.ops.tooltip(…)` |
| pictures and a clip it shows | `assets/` (`picture.png`, `night.png`, `clip.mp4`) |

## Gallery app (Blood code)

`examples/gallery`: every component with a live demo, in one app written with `cell.Ui`. It is the app on the
[Gallery](gallery.html) page, where its web build runs in the page.

| What | Where |
| --- | --- |
| a sidebar with search, groups and counts on a wide window; a list that pushes pages on a phone | `main.blood`: `view`, `groups`, `ui.sidebar_layout`, `ui.nav_stack` |
| the entries (group, name, icon, one line) | `main.blood`: `PRIMITIVES`, `COMPONENTS`, `MORE`, `APPS` |
| a demo per entry, and the events it handles | `demos_prims.blood`, `demos_comp.blood`, `demos_more.blood`, `demos_apps.blood` |
| four small apps: Stocks, Photos, Notes, Settings | `demos_apps.blood` |
| the web page it fills (the docs site's frame) | `web/index.html`; `tools/site/publish-gallery.sh` puts the build on the site |

Its README has the Linux, web and Android build commands.


<figure class="shot"><img src="assets/shots/platforms/linux-gallery.webp" width="1100" height="760" alt="The Gallery app on Linux." loading="lazy"><figcaption>The Gallery app on Linux.</figcaption></figure>

## Gallery (designer form)

A form project made in the Bloodwork with one of nearly every further component: search, password, memo,
picture, avatar, chip, date picker, time field, rating, link, spinner, menu, breadcrumb, steps, alert, table,
tree, bar chart, pagination, calendar, hint, toast and dialog.

| File | Is |
|---|---|
| `main_form.form` | the form (460 × 1100) |
| `main_form.blood` | the handlers |
| `gen/main_form.gen.blood` | generated: fields, `ops()`, `press`, `edit` |
| `gen/main_form.host.gen.blood` | generated: the form as a `cell.App`, `main_form_run()` |
| `assets/picture.png` | the picture the Image control shows |

Its handlers show the common patterns:

```blood
/// mnu_actions.on_choose
fn mnu_actions_choose(mut frmMain: MainForm) {
    let items = frmMain.mnu_actions_items.split("\n")
    frmMain.tst_done = "${items[frmMain.mnu_actions.to_u64()]} chosen"
    frmMain.tst_done_shown = true
}

/// btn_dialog.on_click
fn btn_dialog_click(mut frmMain: MainForm) {
    frmMain.tst_done_shown = false
    frmMain.dlg_confirm = true
}
```


<div class="shots2">
<figure class="shot"><img src="assets/shots/platforms/linux-form-gallery.webp" width="1200" height="830" alt="The designer form on Linux." loading="lazy"><figcaption>The designer form on Linux.</figcaption></figure>
<figure class="shot"><img src="assets/shots/apps/gallery-android.png" width="450" height="819" alt="The same form on Android." loading="lazy"><figcaption>The same form on Android.</figcaption></figure>
</div>

## Demos in the package

`src/demos`: `counter.blood` and `greeter.blood`, and `main.blood`, the `cell-demos` program that also runs TSX
bundles (`cell-demos gpu BUNDLE RUNTIME [TITLE [W H]]`).
