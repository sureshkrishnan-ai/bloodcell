# Effects

Motion and effect building blocks for every Bloodcell app, and six demos built from them.
[Source: src/effects/]({{repo}}/tree/main/src/effects), [examples/effects/]({{repo}}/tree/main/examples/effects)

## Building blocks

| | | Linux GPU | Web | Android |
|---|---|---|---|---|
| [Springs and timing](fx-springs.html) | interruptible springs, easing, timelines, calm / speed / reduced motion, form transitions | yes | yes (effects build) | values arrive at once |
| [Shader](fx-shader.html) | your WGSL fragment shader in a box, with pointer, time and params | yes (`cell.run_fx`) | browsers with WebGPU; elsewhere the fallback drawn underneath | fallback |
| [Glass](fx-glass.html) | blur + tint + lit rim + shadow over a backdrop picture | yes | tint (fallback) | tint (fallback) |
| [3D tilt](fx-3d.html) | cards that tilt toward the pointer in perspective | yes | yes | flat |
| [Gestures and pointer effects](fx-gestures.html) | pointer areas, pan with velocity and fling, pinch (Ctrl + wheel), ripple, proximity | yes | yes | shown, no pointer reports yet |
| [Palette from a picture](fx-palette.html) | the accent of a wallpaper and light / dark colour sets | yes | yes | yes |

Still apps stay still: values ask for frames only while they move, and a shader that is not `live` is drawn again
only when its inputs change.

## Demos

Our own versions of the six ideas on [nsh.dev/effects](https://nsh.dev/effects) (own code, own text, no NSH assets).

<div class="fx-grid">
<a href="fx-headline.html"><img src="assets/effects/headline.png" width="420" height="780" alt="Headline" loading="lazy"><b>Headline</b><span>letters open into faces near the pointer</span></a>
<a href="fx-topup.html"><img src="assets/effects/topup.png" width="420" height="780" alt="Top up" loading="lazy"><b>Top up</b><span>roll, swipe and fling, light, a tilting card</span></a>
<a href="fx-pack.html"><img src="assets/effects/pack.png" alt="Card pack" loading="lazy"><b>Card pack</b><span>tear a foil pack, deal, take a card in the hand</span></a>
<a href="fx-recorder.html"><img src="assets/effects/recorder.png" width="420" height="780" alt="Glass recorder" loading="lazy"><b>Glass recorder</b><span>glass over a wallpaper, light rising with a voice</span></a>
<a href="fx-grid.html"><img src="assets/effects/grid.png" width="420" height="780" alt="Kinetic grid" loading="lazy"><b>Kinetic grid</b><span>a cloth of lines pulled by the pointer</span></a>
<a href="fx-focus.html"><img src="assets/effects/focus.png" width="420" height="780" alt="Focus timer" loading="lazy"><b>Focus timer</b><span>a ring of dots and rolling digits</span></a>
</div>

<style>.fx-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin: 16px 0; }
.fx-grid a { display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: inherit; }
.fx-grid img { width: 100%; aspect-ratio: 420 / 780; object-fit: cover; border-radius: 12px; border: 1px solid #0000001a; }
.fx-grid span { font-size: 13px; opacity: .7; }</style>

Run them: `cd examples/effects && blood build --release -o .bloodwork/bin/effects`, then
`CELL_EFFECT=1 .bloodwork/bin/effects` (1 to 6; unset: all, with a tab bar). `CELL_SCHEME=dark` for the dark look,
`CELL_MOTION=calm` / `reduced` / `speed=1.5` for the motion preferences (also on the Motion sheet).
Web: `examples/effects/build-web.sh <out dir> [1..6]`.

## Frame times

| Demo | CPU per frame | Frames/s while moving | CPU moving | CPU still |
|---|---|---|---|---|
| [headline](fx-headline.html) | 6.3 ms | 128 | 80% | 0.5% |
| [topup](fx-topup.html) | 6.2 ms | 67 | 42% | 0.5% |
| [pack](fx-pack.html) | 11.3 ms | 61 | 69% | 0.7% |
| [recorder](fx-recorder.html) | 3.9 ms | 158 | 62% | 0.5% |
| [grid](fx-grid.html) | 5.9 ms | 118 | 69% | 0.5% |
| [focus](fx-focus.html) | 7.5 ms | 94 | 71% | 0.7% |

Linux GPU host in Xvfb (no compositor; Vulkan on an RTX A2000), the pointer driven by XTest, measured by `examples/effects/tools/measure.py`: CPU time of the process divided by the frames it drew while the pointer moved over the demo. Frames per second follow the pointer's events (a frame is drawn for each move, and every 16 ms while something settles; Xvfb has no vsync, so more than 60). When nothing moves the demos draw **no frames** (counted over 5 s) and use about 0.5 % CPU (the window's event loop).
