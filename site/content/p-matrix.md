# Platform matrix

What runs where today, on every target.

## Targets

| Target | Host | Blood apps | Designer forms | TSX bundles | Status |
|---|---|---|---|---|---|
| Linux (x64) | GPU: Blood ui on wgpu | yes | yes | yes (QuickJS; blood-js) | works |
| Android (arm64) | real Android views | yes | yes | later (needs QuickJS on Android) | works, tested on a Pixel 3 XL |
| Web (wasm32) | GPU: Blood ui in the browser | yes | yes | later | works; this site's Gallery |
| Windows (x64, arm64) | GPU: Direct3D 12 | builds | builds | later | IR bundle finished on Windows; not yet run |
| macOS (arm64, x64) | GPU: Metal | builds | builds | later | IR bundle finished on the Mac; not yet run |
| iOS (arm64) | GPU: Metal (Blood ui's iOS surface) | builds on a Mac | builds on a Mac | later | Blood supports it; finish on a Mac with Xcode; not yet run ([iOS](ios.html)) |
| Terminal | batatui | being built | TUI forms, being built | — | Blood supports it through batatui; host being built now ([Terminal](tui.html)) |
| GTK 4 (Linux) | native GTK widgets | the first demos only | no | the first TSX demos | kept, not developed |

The element and style tables below compare the two hosts that differ most: the GPU host (Linux; the web, Windows
and macOS use the same drawing) and Android.


<div class="shots2">
<figure class="shot"><img src="assets/shots/platforms/linux-form-gallery.webp" width="1200" height="830" alt="One form on Linux…" loading="lazy"><figcaption>One form on Linux…</figcaption></figure>
<figure class="shot"><img src="assets/shots/apps/gallery-android.png" width="450" height="819" alt="…and the same form on Android." loading="lazy"><figcaption>…and the same form on Android.</figcaption></figure>
<figure class="shot"><img src="assets/shots/platforms/web-gallery.webp" width="1100" height="800" alt="Blood code in the browser." loading="lazy"><figcaption>Blood code in the browser.</figcaption></figure>
</div>

## Elements

| Element | Linux | Android |
|---|---|---|
| `view` | GPU box | `FrameLayout` |
| `text` | text box, spans side by side | `TextView`: as many lines as its frame holds; spans as styled runs |
| `input` | Blood `ui` field | `EditText` |
| `textarea` | one field per line | multi-line `EditText` |
| `checkbox`, `radio`, `switch` | drawn | `CheckBox`, `RadioButton`, `Switch` |
| `slider` | drawn, drag | `SeekBar` |
| `progress` | drawn | `ProgressBar` |
| `spinner` | twelve spokes | indeterminate `ProgressBar` |
| `image`, built-in icon | stroked on a canvas | `IconView` |
| `image`, SVG file | TSX apps only | no |
| `image`, picture | texture | `ImageView` |
| `scroll` | scroll area, no bar | `ScrollView` with a bar |
| `plot` | canvas strokes | `PlotView` |
| `web` | a placeholder with the address | `WebView` |
| `video` | a placeholder with the name | `VideoView` with controls |

## Styles

| | Linux | Android |
|---|---|---|
| fill, radius, border, opacity | yes | yes (opacity no) |
| shadow (blur) | yes | no |
| hover and pressed fills | yes | no |
| translucent colours | mixed in sRGB | Android's blending |
| `#rgb` short colours | yes | yes |
| picture radius | yes | yes |
| `cover` crop | yes | yes |

## Events

| | Linux | Android |
|---|---|---|
| press | yes | yes |
| edit | yes | yes |
| layout (TSX `onLayout`) | yes | no |
| keys (shortcuts) | yes (Blood apps and TSX apps) | no |
| ticks (`Ui.every`) | yes | no |
| window resize | Blood apps re-lay out; TSX apps get the size once | `cell.Ui` apps fill the screen; forms are scaled to fit |
| back button | n/a | closes the screen |
