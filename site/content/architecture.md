# Architecture

In Bloodcell the app never draws. It describes its screen; a core keeps that description as a tree and lays it
out; a host per platform shows it.

```
 your app                       Bloodcell core (Blood)                    host
 ─────────                      ───────────────────────                    ────
 Blood: cell.App view/on ─┐
 TSX:  QuickJS + runtime ─┼──►  screen operations ──► tree ──► layout ──►  GPU host: Linux, Windows, macOS,
 Forms: generated code   ─┘     (retained, diffed)    (flexbox)              the web (wasm), iOS
                                                                           Android: real Android views
                                                                           Terminal: batatui
                         ◄────────────── events (press, edit, layout) ──────────────┘
```

## The layers

| Layer | What it does | Where |
|---|---|---|
| App | Your state and logic. Describes the screen; changes state on events. | your package |
| Screen operations | The one format between apps and the core. | [spec](operations.html) |
| Recipes | Components written as operations (`FormOps.button`, `FormOps.table`, …). | `src/forms/form.blood`, `more.blood` |
| Tree | Elements with their tag, text, props and styles; kept between events. | `src/core/tree.blood` |
| Diff | A screen described again in full is compared with the tree; only changes are applied. | `src/core/diff.blood` |
| Styles | React Native style keys become a `Look` per element. | `src/core/style.blood` |
| Layout | One flexbox pass: a box (frame) for every element. | `src/core/flex.blood` |
| Host | Shows the frames and reports input. | `src/hosts/gpu`, `platforms/android` |

## One layout for every platform

Layout happens once, in the core, with React Native's rules ([Layout](layout.html)). Hosts get finished boxes and
never measure or arrange anything themselves, so an app looks the same on every platform and a new host is small.
Text widths come from a table of the host's font, measured once ([Text measuring](text-measuring.html)).

## Three ways to write an app

| | How | Good for |
|---|---|---|
| **Blood** | `impl cell.App` with `view` and `on`; `cell.Ui` builds the screen | new apps, full control, smallest size |
| **TSX** | a compiled TSX bundle run by QuickJS inside Bloodcell | apps written for the React-style runtime |
| **Forms** | drawn in the Bloodwork designer; handlers in Blood | Delphi-style rapid apps |

All three end as the same operations, so they mix: a form runs as a `cell.App` (`Ui.screen`), a TSX app runs on
the same hosts. See [Three ways to write an app](three-ways.html).

## What runs where

| | Linux | Android | Web (wasm) | Windows | macOS | iOS | Terminal |
|---|---|---|---|---|---|---|---|
| Blood apps (`cell.App`) | yes | yes | yes | builds (IR bundle), not yet run | builds (IR bundle), not yet run | planned | planned |
| Designer forms | yes | yes | yes | builds | builds | planned | planned |
| TSX apps | yes (QuickJS) | later | later | later | later | later | later |
| Host | GPU (Blood ui, wgpu) | real Android views (Mounter) | GPU (Blood ui, WebGPU/WebGL2) | GPU (Direct3D 12) | GPU (Metal) | GPU (Metal) | batatui |
| App code | native | native (`libcell.so`, JNI) | WebAssembly | native | native | native | native |

Per-element and per-style differences: [Platform matrix](p-matrix.html). Each target has a page:
[Linux](linux.html), [Android](android.html), [Web](web.html), [Windows](windows.html), [macOS](macos.html),
[iOS](ios.html), [Terminal](tui.html), and the [GPU desktop host](gpu-host.html) they share.

## Threads

Everything runs on one thread today: the host's event loop calls the app's `on`, then `view`, then the core's diff
and layout, then draws. A Blood app's step takes about 0.1 ms on a phone ([Performance numbers](perf.html)), so the
thread is free almost all the time; long work in `on` blocks it.

## What is missing compared with the reference architecture

The design follows the reference architecture's layers (app → operations → retained tree → layout → hosts). What that
architecture has and Bloodcell does not yet:

| Piece | Status here |
|---|---|
| An engine thread separate from the UI thread (JS and layout off the main thread) | one thread |
| Text laid out once off the main thread with real shaping | a width table per host font; no shaping on the GPU host |
| Virtualised lists in the core with recycling | `virtual_list` in `cell.Ui` (Blood); none for TSX |
| Native animation driven by the host | ticks from the app ([Animation](animation.html)) |
| A TSX compiler and CLI of its own (`init`, `dev`, `package`, `publish`) | Bun builds bundles; scripts per target ([CLI](cli.html)) |
| Signed packages, OTA updates, extensions | not built ([Updates and extensions](updates-and-extensions.html)) |
| Capabilities declared by bundles and granted by hosts | Blood's compile-time capabilities only ([Sandbox](sandbox-and-capabilities.html)) |
| Native component registry | built-in elements only ([Native components](native-components.html)) |
| Accessibility on every host | Android only ([Accessibility](accessibility.html)) |
| Windows, macOS and iOS run on real machines; the terminal host | not yet run / being built |
| Embedding in native apps (a view a Java, Swift or GTK app can hold) | not built |

All of these are on the [Roadmap](roadmap.html).

## Where the code is

| Folder | Holds |
|---|---|
| `src/app` | `cell.App`, `cell.run`, `cell.Ui`, `cell.Event`, `cell.Layout`, `cell.Theme` |
| `src/forms` | `FormOps` and the component recipes, date and tree helpers |
| `src/core` | tree, styles, flexbox, diff, icons, core tests |
| `src/hosts/gpu` | the GPU host (Linux, Windows, macOS, the web; iOS next): loop, drawing, pictures, icons |
| `src/js` | QuickJS glue for TSX apps |
| `runtime` | the JavaScript runtime TSX bundles import |
| `platforms/android` | `MainActivity`, `Mounter`, `IconView`, `Native` and the Blood JNI bridge |
| `tools/android` | `build-apk.sh` |
| `examples` | the counter, the Gallery, the doc pictures and the docs' code (`docsnippets`) |
| `tools` | Android, web, desktop and TSX builds, the perf script, the site builder |

## Credit

Architecture after the Apache-2.0 NSH project.
