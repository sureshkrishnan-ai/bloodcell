# Headline

Letters that open into little round faces near the pointer; the line makes room and closes again. [Source: examples/effects/headline.blood]({{repo}}/tree/main/examples/effects/headline.blood)

**Techniques:** Springs, pointer proximity.

<figure class="shot"><img src="assets/effects/headline.png" width="420" height="780" alt="Headline on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop (GPU host).</figcaption></figure>

<figure class="shot"><img src="assets/effects/headline-strip.png" width="1290" height="390" alt="Headline: frames over time" loading="lazy"><figcaption>Frames over time.</figcaption></figure>

## Live

<p><a href="play/effects/index.html#1" target="_blank" rel="noopener">Open the web build in a new tab</a> (WebAssembly; shaders need a browser with WebGPU).</p>
<iframe src="play/effects/index.html#1" title="Headline, running live" style="width:100%;max-width:440px;height:820px;border:1px solid var(--line, #ddd);border-radius:12px" loading="lazy"></iframe>

## How it is built

- `ui.pointer_area` (hover) and `Pointer.near`: each letter's pull from the pointer
- `ui.spring` per letter (`Spring.follow`): how open it is
- `ui.at`, `ui.text`, `ui.dot`: letters and faces placed by the springs' widths, so the line stretches
- `ui.text_width`: the letters' widths at rest

Run it: `CELL_EFFECT=1 examples/effects/.bloodwork/bin/effects` (after `cd examples/effects && blood build --release -o .bloodwork/bin/effects`).

## Frame time

| | |
|---|---|
| CPU per frame while it moves | 6.3 ms |
| Frames drawn per second (pointer moving) | 128 |
| CPU while it moves / while still | 80% / 0.5% |

Linux GPU host in Xvfb (no compositor; Vulkan on an RTX A2000), the pointer driven by XTest, measured by `examples/effects/tools/measure.py`: CPU time of the process divided by the frames it drew while the pointer moved over the demo. Frames per second follow the pointer's events (a frame is drawn for each move, and every 16 ms while something settles; Xvfb has no vsync, so more than 60). When nothing moves the demos draw **no frames** (counted over 5 s) and use about 0.5 % CPU (the window's event loop).

**Web** (headless Chromium over CDP in real time, Canvas 2D, the pointer dragged over the demo; `examples/effects/tools/webmeasure.mjs`): the Blood step (event, view, layout, draw lists, in WebAssembly) takes 28.61 ms a frame, 19 steps a second while dragging, and **0 steps** in 3 s while still. Measured on a busy 30-load machine; the step time is mostly the view written again with every animated value read from text in the Ui's memo, which a later version can keep as numbers.
