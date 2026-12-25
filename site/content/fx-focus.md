# Focus timer

A ring of 60 dots, one an hour, and the time in dot-matrix digits that roll in as they change; each second a wave swells along the ring. Drag round the ring to set the minutes. +1 min, Pause, Cancel with Undo. [Source: examples/effects/focus.blood]({{repo}}/tree/main/examples/effects/focus.blood)

**Techniques:** Drag, timelines, springs.

<figure class="shot"><img src="assets/effects/focus.png" width="420" height="780" alt="Focus timer on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop (GPU host).</figcaption></figure>

<figure class="shot"><img src="assets/effects/focus-strip.png" width="1290" height="390" alt="Focus timer: frames over time" loading="lazy"><figcaption>Frames over time.</figcaption></figure>

## Live

<p><a href="play/effects/index.html#6" target="_blank" rel="noopener">Open the web build in a new tab</a> (WebAssembly; shaders need a browser with WebGPU).</p>
<iframe src="play/effects/index.html#6" title="Focus timer, running live" style="width:100%;max-width:440px;height:820px;border:1px solid var(--line, #ddd);border-radius:12px" loading="lazy"></iframe>

## How it is built

- Each dot's size is a spring: the wave (a timeline started every second) and the finger (`Pointer.near`) push it up
- Digits: 5 × 7 dots, rolled in by `ui.play` with a spring when the digit changes
- The ring is a pan area: the angle sets the minutes
- The timer counts to a moment (the local time), so it is right after a sleep

Run it: `CELL_EFFECT=6 examples/effects/.bloodwork/bin/effects` (after `cd examples/effects && blood build --release -o .bloodwork/bin/effects`).

## Frame time

| | |
|---|---|
| CPU per frame while it moves | 7.5 ms |
| Frames drawn per second (pointer moving) | 94 |
| CPU while it moves / while still | 71% / 0.7% |

Linux GPU host in Xvfb (no compositor; Vulkan on an RTX A2000), the pointer driven by XTest, measured by `examples/effects/tools/measure.py`: CPU time of the process divided by the frames it drew while the pointer moved over the demo. Frames per second follow the pointer's events (a frame is drawn for each move, and every 16 ms while something settles; Xvfb has no vsync, so more than 60). When nothing moves the demos draw **no frames** (counted over 5 s) and use about 0.5 % CPU (the window's event loop).

**Web** (headless Chromium over CDP in real time, Canvas 2D, the pointer dragged over the demo; `examples/effects/tools/webmeasure.mjs`): the Blood step (event, view, layout, draw lists, in WebAssembly) takes 66.49 ms a frame, 10 steps a second while dragging, and **0 steps** in 3 s while still. Measured on a busy 30-load machine; the step time is mostly the view written again with every animated value read from text in the Ui's memo, which a later version can keep as numbers.
