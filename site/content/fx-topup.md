# Top up

Type an amount, choose where the money comes from, swipe to confirm: light wells up from the button and a card springs up and tilts toward the pointer. The balances are made up. [Source: examples/effects/topup.blood]({{repo}}/tree/main/examples/effects/topup.blood)

**Techniques:** Pan + fling, shader, 3D, springs.

<figure class="shot"><img src="assets/effects/topup.png" width="420" height="780" alt="Top up on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop (GPU host).</figcaption></figure>

<figure class="shot"><img src="assets/effects/topup-strip.png" width="1290" height="390" alt="Top up: frames over time" loading="lazy"><figcaption>Frames over time.</figcaption></figure>

## Live

<p><a href="play/effects/index.html#2" target="_blank" rel="noopener">Open the web build in a new tab</a> (WebAssembly; shaders need a browser with WebGPU).</p>
<iframe src="play/effects/index.html#2" title="Top up, running live" style="width:100%;max-width:440px;height:820px;border:1px solid var(--line, #ddd);border-radius:12px" loading="lazy"></iframe>

## How it is built

- Digits roll in with `ui.play` (a spring timeline per position, run again when the character changes); the amount's width is a spring
- `ui.ripple` keys light up from the point pressed
- The swipe: `ui.pointer_area` (pan), `ui.snap` while held, `ui.spring_v` with the release velocity (a fling) after
- The light: `ui.shader` (`bloom.wgsl`) driven by a timeline
- The card: `ui.spring_from` (it arrives from below) and `ui.tilt`

Run it: `CELL_EFFECT=2 examples/effects/.bloodwork/bin/effects` (after `cd examples/effects && blood build --release -o .bloodwork/bin/effects`).

## Frame time

| | |
|---|---|
| CPU per frame while it moves | 6.2 ms |
| Frames drawn per second (pointer moving) | 67 |
| CPU while it moves / while still | 42% / 0.5% |

Linux GPU host in Xvfb (no compositor; Vulkan on an RTX A2000), the pointer driven by XTest, measured by `examples/effects/tools/measure.py`: CPU time of the process divided by the frames it drew while the pointer moved over the demo. Frames per second follow the pointer's events (a frame is drawn for each move, and every 16 ms while something settles; Xvfb has no vsync, so more than 60). When nothing moves the demos draw **no frames** (counted over 5 s) and use about 0.5 % CPU (the window's event loop).

**Web** (headless Chromium over CDP in real time, Canvas 2D, the pointer dragged over the demo; `examples/effects/tools/webmeasure.mjs`): the Blood step (event, view, layout, draw lists, in WebAssembly) takes 16.67 ms a frame, 18 steps a second while dragging, and **0 steps** in 3 s while still. Measured on a busy 30-load machine; the step time is mostly the view written again with every animated value read from text in the Ui's memo, which a later version can keep as numbers.
