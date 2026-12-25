# Web

A Bloodcell app written in Blood runs in the browser as WebAssembly: the same core and the same GPU host, drawing
with Blood ui's browser host (WebGPU or WebGL2). The [Gallery](gallery.html) on this site is that build.


<div class="shots2">
<figure class="shot"><img src="assets/shots/platforms/web-gallery.webp" width="1100" height="800" alt="The Gallery example as WebAssembly in headless Chromium." loading="lazy"><figcaption>The Gallery example as WebAssembly in headless Chromium.</figcaption></figure>
<figure class="shot"><img src="assets/shots/platforms/web-counter.webp" width="600" height="500" alt="The counter example in the browser." loading="lazy"><figcaption>The <code>counter</code> example in the browser.</figcaption></figure>
</div>

## Build

```sh
# 1. generate the web package for the app (Bloodwork: the Web target and F9, or bloodgen_web.generate_app)
# 2. compile and assemble the site
CELL_WEB_DIR=.bloodwork/web/blood CELL_OUT=.bloodwork/web/site CELL_TITLE="My app" CELL_ASSETS=assets \
  sh tools/web/build-web.sh
# 3. serve it (any static server)
cd .bloodwork/web/site && python3 -m http.server 8831
```

| Output | Is |
|---|---|
| `surface.wasm` | the app, Bloodcell and Blood ui, compiled `--release` for `wasm32-unknown-unknown` |
| `*.js`, `ui.wgsl` | Blood ui's browser host and its shaders |
| `index.html` | the page: `tools/web/index.html` (480 × 800), or `CELL_WEB_W` / `CELL_WEB_H`, or your own `CELL_INDEX` |
| `assets/` | the app's pictures |

Needs `wasm-ld` (`apt install lld-19`). Wasm SIMD is off (`BLOOD_CPU=-mno-simd128`) because LLVM 19 crashes on
some SIMD operations; the linker runs with an 8 MB stack (`tools/web/wasm-ld.sh`).

## What works

Everything the GPU host draws: all components, pictures, icons, scroll views, canvas, keyboard and pointer input,
shortcuts and ticks. Text fields use the browser's input elements, so typing, IME and paste work.

## Embed it

Put the built folder on any static host and show it in an `<iframe>`, as the Gallery page does.

## Not yet

- TSX apps on the web (QuickJS compiled to wasm, or the browser's own JavaScript).
- Web view (`<iframe>`) and video (`<video>`) elements; they show placeholders.
- Networking through the browser's `fetch`; storage in `localStorage`.
- Split bundles and loading code on demand; page titles and text for search engines.

## Building the apps

The eight apps of the [Apps gallery](apps.html) build for this platform with one command: `apps/build.sh <app> web` ([source]({{repo}}/tree/main/apps/build.sh)), for example `apps/build.sh weather web`.
