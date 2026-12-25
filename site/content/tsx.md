# Writing apps in TSX

Bloodcell runs TSX apps: components, signals and effects compiled to a JavaScript bundle. The bundle runs in
**QuickJS** inside Bloodcell; its runtime (`runtime/`) turns what the app renders into
[screen operations](operations.html), and the Linux GPU host shows them.

## App settings

A TSX app keeps its settings in `package.blood`, like a Blood app: no separate JSON manifest
([Project layout](project-layout.html#a-tsx-app)).

## Run a bundle

```sh
cell-demos gpu path/to/bundle.js runtime "Calculator" 1086 581
```

| Argument | Is |
|---|---|
| bundle | the compiled app |
| `runtime` | Bloodcell's JS runtime folder |
| title, width, height | the window (default 960 × 640) |

The app's `assets/` sit next to its bundle. `Storage` is kept in `~/.local/share/bloodcell-storage.json`.

## Imports the runtime provides

The module names are the runtime's own:

| Import | Is |
|---|---|
| `nsh` | signals, effects, `mount`, components (`View`, `Text`, `Scroll`, `Image`, `Overlay`, `TextArea`, `Spinner`), environment, `Storage`, `Clipboard`, `keymap` |
| `nsh:rt` | what compiled TSX calls (`element`, `insert`, `prop`, `cond`, `each`, …) |
| `nsh/base` | `Input`, `Select`, `Switch`, `Checkbox`, `RadioButton`, `RadioGroup`, `Slider`, `ProgressBar`, `Button`, `Tabs`, `ToggleButton`, `Scrollbar` |
| `nsh/base/plot` | `Plot`, `Line`, `Grid`, `PlotAxis` |
| `nsh/desktop` | `Window`, `Menu` (the in-window menu bar) |
| `nsh/mobile` | `BackHandler` (does nothing on Linux) |

Reference: [Runtime module](api-tsx-runtime.html), [Base components](api-tsx-base.html),
[Environment](api-tsx-env.html).

## Light or dark

The scheme comes from `CELL_SCHEME` (`dark` or `light`), else from the desktop's `color-scheme` setting. Apps read
it with `colorScheme()` and change it with `setColorScheme`.

## The JavaScript engine

| Engine | Language | Speed (a calculator app, per key) | Default |
|---|---|---|---|
| QuickJS-ng | C | about 1 ms of JavaScript | yes |
| blood-js | pure Blood | about 140 ms | no (`bjs/`) |

## Building bundles

Bloodcell does not compile TSX itself yet: bundles come from an existing TSX toolchain. Its own TSX build is
**later**. See the [TSX guide](g-tsx.html).
