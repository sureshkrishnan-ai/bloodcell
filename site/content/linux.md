# Linux

The Linux host draws with Blood's `ui` package on the GPU (wgpu-native over Vulkan). It places every element at
the frame the core computed and draws boxes, text, fields, icons, pictures, plots and scroll views.

| | |
|---|---|
| App size | about 1.5 MB, plus the shared wgpu-native library (9 MB) |
| Window | X11 or Wayland |
| Headless | Mesa's software Vulkan (lavapipe) under Xvfb works for tests and screenshots |
| Blood apps | `cell.run`, `cell.run_themed` |
| Designer forms | run as a `cell.App` |
| TSX apps | `cell.run_gpu` (`cell-demos gpu …`) |

```sh
blood build -o myapp && ./myapp
```


<div class="shots2">
<figure class="shot"><img src="assets/shots/platforms/linux-gallery.webp" width="1100" height="760" alt="The Gallery example (examples/gallery) in a Linux window, drawn by the GPU host." loading="lazy"><figcaption>The Gallery example (<code>examples/gallery</code>) in a Linux window, drawn by the GPU host.</figcaption></figure>
<figure class="shot"><img src="assets/shots/platforms/linux-form-components.webp" width="460" height="690" alt="A Visual Blood form (the components sample) on Linux." loading="lazy"><figcaption>A Visual Blood form (the <code>components</code> sample) on Linux.</figcaption></figure>
</div>

## The loop

1. The app's screen is applied to the tree (`Tree.sync` for Blood apps, the runtime's operations for TSX).
2. When the tree or the window size changed, the core lays it out again.
3. The host draws every element at its frame, every frame.
4. A click, typing, a drag, a bound shortcut or a timer tick becomes an event; the app handles it and the loop
   repeats. When the window changes size, a Blood app's screen is written again at the new size.

Details: [Drawing on Linux](p-linux-drawing.html).

## What each element becomes

| Element | Drawn as |
|---|---|
| `view` | a box (fill, radius, border, opacity, shadow blur); pressable when `$press` |
| `text` | a text box; nested `text` runs side by side |
| `web`, `video` | a placeholder box with the address or the name (no web engine or player yet) |
| `input` | a Blood `ui` field; `secure` shows dots |
| `textarea` | one field per line |
| `checkbox`, `radio`, `switch`, `slider`, `progress` | drawn by Bloodcell in the tint colour |
| `spinner` | twelve spokes on a canvas |
| `image` | a built-in or SVG icon stroked on a canvas, or a picture texture (`cover` crops, corners rounded) |
| `plot` | strokes on a canvas |
| `scroll` | a Blood `ui` scroll area |

## Limits

- Text areas are one field per line with no wrapping; passwords edit only at the end.
- Scroll views have no scroll bar.
- Web views and videos are placeholders.
- `textDecorationLine` is not drawn (links draw their own 1-point line).

Packaging (`.deb`, AppImage) is **later**.

## Building the apps

The eight apps of the [Apps gallery](apps.html) build for this platform with one command: `apps/build.sh <app> linux` ([source]({{repo}}/tree/main/apps/build.sh)), for example `apps/build.sh weather linux`.

## The wgpu toolchain (`BLOOD_CC`)

Blood's `ui` package draws through [wgpu-native](https://github.com/gfx-rs/wgpu-native) (see the `ui` package's
README in Blood). If wgpu-native's headers and library are not where your C compiler looks already, put them in a
folder of your own and give Blood a small compiler wrapper through `BLOOD_CC`; keep the wrapper in that folder's
`bin/`, so the headers count as system headers:

```sh
#!/bin/sh
# <prefix>/bin/wgpu-cc: clang with wgpu-native (<prefix>/include, <prefix>/lib)
prefix=$(cd "$(dirname "$0")/.." && pwd)
exec clang -DUI_LINUX_HAS_WGPU=1 -I"$prefix/include" -L"$prefix/lib" -Wl,-rpath,"$prefix/lib" "$@"
```

```sh
BLOOD_CC=<prefix>/bin/wgpu-cc BLOOD_CPU=generic blood build --release -o myapp
```

`BLOOD_CPU=generic` makes programs that run on any x86-64, also CPUs without AVX2.

