# Glass recorder

A glass pill over a wallpaper with a round button: record and light rises in the glass with the voice; kept notes are listed on a second glass panel. The voice is made up (no microphone), so it runs anywhere. [Source: examples/effects/recorder.blood]({{repo}}/tree/main/examples/effects/recorder.blood)

**Techniques:** Glass, springs, ripple.

<figure class="shot"><img src="assets/effects/recorder.png" width="420" height="780" alt="Glass recorder on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop (GPU host).</figcaption></figure>

<figure class="shot"><img src="assets/effects/recorder-strip.png" width="1290" height="390" alt="Glass recorder: frames over time" loading="lazy"><figcaption>Frames over time.</figcaption></figure>

## Live

<p><a href="play/effects/index.html#4" target="_blank" rel="noopener">Open the web build in a new tab</a> (WebAssembly; shaders need a browser with WebGPU).</p>
<iframe src="play/effects/index.html#4" title="Glass recorder, running live" style="width:100%;max-width:440px;height:820px;border:1px solid var(--line, #ddd);border-radius:12px" loading="lazy"></iframe>

## How it is built

- `ui.backdrop` + `ui.glass`: the wallpaper blurred once, tinted, with a lit rim and a shadow
- The glass leans toward the pointer and bulges while pressed: springs on its offset and size (a wobbly spring when let go)
- 36 bars, each a spring toward the voice's level a moment ago
- `ui.ripple` buttons; a note's progress is a `ui.play` timeline

Run it: `CELL_EFFECT=4 examples/effects/.bloodwork/bin/effects` (after `cd examples/effects && blood build --release -o .bloodwork/bin/effects`).

## Frame time

| | |
|---|---|
| CPU per frame while it moves | 3.9 ms |
| Frames drawn per second (pointer moving) | 158 |
| CPU while it moves / while still | 62% / 0.5% |

Linux GPU host in Xvfb (no compositor; Vulkan on an RTX A2000), the pointer driven by XTest, measured by `examples/effects/tools/measure.py`: CPU time of the process divided by the frames it drew while the pointer moved over the demo. Frames per second follow the pointer's events (a frame is drawn for each move, and every 16 ms while something settles; Xvfb has no vsync, so more than 60). When nothing moves the demos draw **no frames** (counted over 5 s) and use about 0.5 % CPU (the window's event loop).

**Web** (headless Chromium over CDP in real time, Canvas 2D, the pointer dragged over the demo; `examples/effects/tools/webmeasure.mjs`): the Blood step (event, view, layout, draw lists, in WebAssembly) takes 21.11 ms a frame, 20 steps a second while dragging, and **0 steps** in 3 s while still. Measured on a busy 30-load machine; the step time is mostly the view written again with every animated value read from text in the Ui's memo, which a later version can keep as numbers.
