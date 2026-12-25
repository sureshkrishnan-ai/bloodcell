# Bloodcell

**Bloodcell is a native app toolkit for the [Blood](https://github.com/anomalyco/blood) language.** Write your
app's logic in Blood (or TSX), describe its screen with Bloodcell's components, and build the same code for Linux,
the web, Android and the terminal (Windows, macOS and iOS build, not yet run).

![The component gallery on Linux](site/assets/shots/platforms/linux-gallery.webp)

```blood
impl cell.App for Counter {
    fn view(s: Self, mut ui: cell.Ui) {
        ui.col(cell.Layout { gap: 14.0, pad: 24.0 }) { mut ui =>
            ui.title("${s.count}")
            ui.row(cell.Layout { gap: 8.0 }) { mut ui =>
                ui.button("minus", "−")
                ui.primary("plus", "+")
            }
        }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.pressed("plus") { s.count = s.count + 1 }
        if e.pressed("minus") { s.count = s.count - 1 }
    }
}
```

- **Documentation:** <https://sureshkrishnan-ai.github.io/bloodcell-docs/> (the source is in `site/`).
- **Apps:** eight complete apps in [`apps/`](apps/) (calendar, notes, tasks, weather, a stock tracker on
  simulated prices, a system monitor, settings, photos), each on Linux, Android and the web.
- **Bloodwork**, the visual IDE (draw forms, write the handlers in Blood): <https://github.com/sureshkrishnan-ai/bloodwork>.

| Linux | Phone width | Web |
|---|---|---|
| ![Week on Linux](apps/week/docs/week-desktop.webp) | ![Week at phone width](apps/week/docs/week-phone.webp) | ![Week in the browser](apps/week/docs/week-web.png) |

## Quick start

You need Linux (x86-64), [Blood 0.0.22](https://github.com/anomalyco/blood/releases) (`blood` on `PATH`; on CPUs
without AVX2 run it under `qemu-x86_64 -cpu max`), clang, GTK 4 development files (`libgtk-4-dev`) and Vulkan.
Blood's `ui` package draws with wgpu-native: see [Linux](site/content/linux.md#the-wgpu-toolchain-blood_cc) for
`BLOOD_CC`.

```sh
mkdir blood-work && cd blood-work
git clone https://github.com/sureshkrishnan-ai/bloodcell
git clone https://github.com/sureshkrishnan-ai/bloodwork          # optional: the IDE, and the web / Android generators
cp bloodcell/workspace.blood.example workspace.blood  # Blood path dependencies resolve inside a workspace
blood pkg lock                                        # fetches Blood's packages (ui, svg, image, md)

cd bloodcell
blood check                                           # type-check the toolkit, the examples and the apps
blood test                                            # the toolkit's and the apps' tests

cd examples/counter
BLOOD_CPU=generic blood build --release -o counter && ./counter
```

Build an app for Linux, the web or Android (the web and Android builds use Bloodwork's generators, found at
`../bloodwork` or `BLOODWORK=<bloodwork>/ide`):

```sh
apps/build.sh weather linux        # -> apps/weather/.bloodwork/bin/weather
apps/build.sh weather web          # -> apps/weather/.bloodwork/web/site (serve it: python3 -m http.server -d ...)
apps/build.sh weather android      # -> apps/weather/.bloodwork/android/weather.apk (Android SDK + NDK 28)
```

The web build needs LLVM's `wasm-ld` (`apt install lld`).

## What is here

| Path | What |
|---|---|
| `src/core/` | the element tree, styles, flexbox layout, retained diff, icons |
| `src/app/` | `cell.App`, `cell.Ui` (the components), `cell.run` |
| `src/forms/` | `FormOps`: the screen operations forms and the Android host speak |
| `src/hosts/` | the GPU host (Blood `ui`) and the GTK host |
| `src/js/`, `runtime/`, `native/quickjs/` | the TSX host: QuickJS and the JavaScript runtime |
| `platforms/android/` | the Android host: real Android views, mounted by a small Java layer |
| `tui/` | `celltui` (package `bloodcell_tui`): terminal forms and controls on batatui |
| `apps/` | the showcase apps and `apps/build.sh` |
| `examples/` | counter, the component gallery, showcases, the docs' snippets |
| `tools/` | web, Android and desktop build scripts, the docs site builder (`tools/site`), performance tools |
| `site/` | the documentation (Markdown in `site/content`) |
| `third_party/batatui/` | batatui (MIT), a Blood port of Ratatui |

## The documentation site

```sh
cd tools/site && blood build -o cell_site && cd ../..
tools/site/cell_site site                 # site/content/*.md -> site/out/
sh tools/site/publish-gallery.sh          # adds the Gallery's web build (examples/gallery/README.md)
```

The prebuilt site is in `docs-site/` and is published by GitHub Pages (`.github/workflows/pages.yml`).

## Licence

MIT (see `LICENSE`). Third-party code and credits: [THIRD_PARTY.md](THIRD_PARTY.md). Bloodcell's architecture is
after the Apache-2.0 NSH project; the documentation's gallery layout is after the Apache-2.0 NSH gallery.
Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).
