# Card pack

A foil pack: drag along the strip to tear it open, the cards are dealt one after another; take one in the hand and it tilts toward the pointer. Players, clubs and numbers are made up; the art is drawn by the code. [Source: examples/effects/pack.blood]({{repo}}/tree/main/examples/effects/pack.blood)

**Techniques:** Drag, fling, timelines, shader, 3D.

<figure class="shot"><img src="assets/effects/pack.png" alt="Card pack on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop (GPU host).</figcaption></figure>

<figure class="shot"><img src="assets/effects/pack-strip.png" alt="Card pack: frames over time" loading="lazy"><figcaption>Frames over time.</figcaption></figure>

## Live

<p><a href="play/effects/index.html#3" target="_blank" rel="noopener">Open the web build in a new tab</a> (WebAssembly; shaders need a browser with WebGPU).</p>
<iframe src="play/effects/index.html#3" title="Card pack, running live" style="width:100%;max-width:440px;height:820px;border:1px solid var(--line, #ddd);border-radius:12px" loading="lazy"></iframe>

## How it is built

- The foil: `ui.shader` (`foil.wgsl`) catching the light where the pointer is
- The strip: a pan area; let go it springs back or (past half way, or flung) flies off with its speed (`ui.spring_v`)
- The deal: `ui.play` timelines with `cell.stagger` delays
- The card in the hand: springs on place and size, `ui.tilt`

Run it: `CELL_EFFECT=3 examples/effects/.bloodwork/bin/effects` (after `cd examples/effects && blood build --release -o .bloodwork/bin/effects`).

## Frame time

| | |
|---|---|
| CPU per frame while it moves | 11.3 ms |
| Frames drawn per second (pointer moving) | 61 |
| CPU while it moves / while still | 69% / 0.7% |

Linux GPU host in Xvfb (no compositor; Vulkan on an RTX A2000), the pointer driven by XTest, measured by `examples/effects/tools/measure.py`: CPU time of the process divided by the frames it drew while the pointer moved over the demo. Frames per second follow the pointer's events (a frame is drawn for each move, and every 16 ms while something settles; Xvfb has no vsync, so more than 60). When nothing moves the demos draw **no frames** (counted over 5 s) and use about 0.5 % CPU (the window's event loop).

**Web** (headless Chromium over CDP in real time, Canvas 2D, the pointer dragged over the demo; `examples/effects/tools/webmeasure.mjs`): the Blood step (event, view, layout, draw lists, in WebAssembly) takes 2.48 ms a frame, 26 steps a second while dragging, and **0 steps** in 3 s while still. Measured on a busy 30-load machine; the step time is mostly the view written again with every animated value read from text in the Ui's memo, which a later version can keep as numbers.
