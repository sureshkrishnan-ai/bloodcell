# The GPU desktop host

The host that draws Bloodcell's tree itself, with Blood's own UI kit (`pkg/ui`) on the GPU. It is the host for
Linux today and the one the web, Windows and macOS builds use.

| Target | Blood ui backend |
|---|---|
| Linux | wgpu (Vulkan or GL) |
| Web | WebGPU / WebGL2 in the browser |
| Windows | Direct3D 12 (builds; not yet run) |
| macOS | Metal (builds; not yet run) |


<figure class="shot mid"><img src="assets/shots/platforms/linux-showcase.webp" width="420" height="820" alt="The Showcase example on the GPU host (Linux): stats, a line chart, a donut chart, an accordion, toggles." loading="lazy"><figcaption>The Showcase example on the GPU host (Linux): stats, a line chart, a donut chart, an accordion, toggles.</figcaption></figure>

## How it works

`cell.run` opens a Blood ui window and runs a loop: on each input event the app's `on` runs, `view` writes the
screen, the core syncs the tree and lays it out, and the host draws the frames: boxes with fills, borders, radii
and shadows; text; fields (Blood ui text fields, so typing, selection and paste are Blood ui's); icons; pictures
as textures; canvas strokes. See [Drawing on Linux](p-linux-drawing.html) and [Linux](linux.html).

## Differences from Android

| | GPU host | Android |
|---|---|---|
| Controls | drawn | real Android views |
| Shadows, hover, pressed fills, opacity | yes | no |
| Shortcuts, ticks | yes | no |
| Web view, video | placeholders | real |
| Screen readers | no | TalkBack |

## Embedding

A Blood ui app can host a Bloodcell screen: draw it with `draw_with(tree, frames, scene)` inside your own window
loop ([GPU host API](api-gpu-host.html)).

## Not yet

- Several windows, native menu bars, tray icons, file dialogs (Blood ui has `ui.app` and `ui.desktop` for some of
  these; Bloodcell does not use them yet).
- Right and middle mouse buttons, horizontal scrolling on Linux.
