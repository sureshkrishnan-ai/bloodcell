# Intro teasers: Bloodcell and Bloodwork

`gen_intro.py` renders two short (19 s, 1280x720, 30 fps, H.264 + AAC) teasers in an
early-90s raycaster style:

- `Bloodcell-intro.mp4`: a torch-lit corridor whose pillars carry glowing UI "cells"
  (button, switch, slider, chart, checkboxes, gauge), towards the Bloodcell emblem (a blood
  drop with a hexagonal cell pattern inside a gold thorned ring). Then the portal, vortex, flash,
  the BLOODCELL wordmark, the tagline "One Blood app. Every platform." with
  Linux · Windows · macOS · Web · Android · iOS · Terminal, and the blood melt to black.
- `Bloodwork-intro.mp4`: the same corridor with floating IDE panels (Tool Palette, Object
  Inspector, a form being designed, a code editor), ending in a forge chamber with an anvil,
  sparks and the Bloodwork emblem (a drop in an IDE window, crossed by a forge hammer). Then the
  portal, vortex, flash, BLOODWORK wordmark, "Design it. Write it in Blood. Run it everywhere.",
  and the melt.

## Everything is procedural

No frames, textures, music, samples or artwork from anywhere else are used. The code makes:

- the world: a numpy DDA raycaster at 320x180 (walls, floor, ceiling, billboard sprites,
  particles), procedural brick, stone, carpet, panel, torch, hex and forge textures, torch flicker
  lighting, upscaled 4x nearest-neighbour;
- the look: a fixed ~100-colour blood/gold/stone palette with 4x4 Bayer dithering;
- the emblems, UI cells and IDE panels, drawn with Pillow primitives and numpy;
- the wordmarks: our own glyphs, built from polylines swept by a broad calligraphy nib,
  roughened with noise and given drips and thorns (no font);
- the vortex, starburst, cream flash, logo background and the melt;
- the soundtrack, synthesized with numpy: detuned saw drone, heartbeat, torch crackle,
  bells / hologram whirs / anvil clangs, filtered-noise whooshes, a riser, the impact,
  an additive "organ" sting, drips, and an FFT-convolved noise reverb.

The only outside asset is the system font DejaVu (Serif Bold, Sans, Sans Mono) for the tagline
and the tiny panel text; its licence (Bitstream Vera / public domain changes) allows this.

## Re-render

Needs Python 3 with numpy and Pillow, and ffmpeg (with libx264 and aac).

```sh
cd tools/video
nice python3 gen_intro.py bloodcell bloodwork            # -> ~/Videos/Bloodcell-intro.mp4, Bloodwork-intro.mp4
nice python3 gen_intro.py bloodwork --stills 3,7,12.5     # PNG stills into --work for quick review
```

Options: `--out DIR` (default `~/Videos`), `--work DIR` (default `intro-video` in the system's temporary folder; the
WAV soundtrack and stills go there). Each video takes a few minutes on a 4-core CPU.

Contact sheet (one frame per second):

```sh
ffmpeg -i ~/Videos/Bloodcell-intro.mp4 -vf "fps=1,scale=320:-1,tile=5x4" -frames:v 1 sheet.png
```

Timeline constants (`T_PORTAL`, `T_VORTEX`, `T_FLASH`, `T_LOGO`, `T_TAG`, `T_MELT`, `T_END`) and
per-video settings (`CFG`) are near the middle of the script.

## Licence

MIT. Copyright (c) 2026 the Bloodcell authors.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge, publish, distribute,
sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
