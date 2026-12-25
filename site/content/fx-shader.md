# Shader

A box drawn by your own fragment shader, inside the layout like any other box: clipped to its corners, sized by
its `Layout`, with the pointer, the time and your numbers as inputs.
[Source: src/effects/ui_effects.blood]({{repo}}/tree/main/src/effects/ui_effects.blood),
[fx_host.blood]({{repo}}/tree/main/src/effects/fx_host.blood),
[native/effects/cell_fx_wgpu.c]({{repo}}/tree/main/native/effects/cell_fx_wgpu.c)

```blood
let params = Vec.new<f32>()
for x in [lag_x, lag_y, pull, 22.0] { params.push(x) }        // U.p0 (up to 16 numbers: U.p0 .. U.p3)
ui.shader("grid", "asset:/shaders/cloth.wgsl", params, false, "#f2f2f7", cell.Layout { grow: true, radius: 18.0 })
```

The WGSL defines one function; Bloodcell adds the uniforms, a vertex shader that covers the box and the entry point:

```wgsl
fn effect(p: vec2<f32>) -> vec4<f32> {          // p: the point in the box, in points
    let d = length(p - U.pointer);               // U.pointer: the pointer in the box (-1 when away)
    let glow = exp(-d * d / 4000.0) * U.p0.x;   // U.p0..U.p3: your params
    return vec4<f32>(vec3<f32>(0.2, 0.5, 1.0) * glow, 1.0);   // straight RGBA
}
```

| Uniform | |
|---|---|
| `U.size` | the box (points) |
| `U.pointer` | the pointer in the box (points; -1, -1 when it is away) |
| `U.press` | 1 while pressed |
| `U.time` | seconds |
| `U.scale` | pixels per point |
| `U.p0` .. `U.p3` | the 16 numbers you pass (spring values, colours, a level) |

`live: true` draws it every frame while it is on the screen (it moves by itself, e.g. it reads `U.time`); otherwise it
is drawn again only when its params, the pointer or its size change, so a still shader costs nothing. The box is a
pointer area: `Event.pointed(key)`. A shader that does not compile shows the compiler's message in the box. If the GPU device is lost (a driver reset), the Linux and web shader hosts make a new one and draw again.

## Hosts

| Host | |
|---|---|
| Linux GPU | yes: apps started with `cell.run_fx` (their `main` provides `cell.FxGpu` next to `ui.WindowHost`). The shader runs on its own small wgpu device and the pixels are read back and uploaded as the box's picture (about 1 ms for a 420 × 600 box on an RTX A2000). `cell.run` / `run_sys` show the fallback colour |
| Web | in the effects build, where the browser has WebGPU (`examples/effects/web/fx.js`: the same WGSL, a canvas per box over the page; put shaders where nothing is drawn on top of them). Not verified here: headless Chromium in this lab has no WebGPU, so the checks saw the fallback. Draw the fallback underneath (the demos do: the CPU cloth under the kinetic grid, a gradient under the foil) and give the shader a clear `fallback` |
| Android | the fallback colour |

Blood's `ui` package draws only its own pipelines on Linux (its custom-material slots exist on the Mac only), so
Bloodcell keeps the shader on a device of its own; a future `ui` with Linux materials would draw it in place.

## Examples

Kinetic grid (`examples/effects/assets/shaders/cloth.wgsl`), the top-up light (`bloom.wgsl`) and the card pack's foil
(`foil.wgsl`).
