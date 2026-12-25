# Images and assets

Pictures, icons and other files an app ships or reads. The details of each call are on [Picture](c-picture.html),
[Icon](c-icon.html) and [Pictures and assets](g-pictures.html); this page is the overview.

## Pictures in the app

```blood
ui.picture("asset:/cover.jpg", 160.0, 100.0, "cover")     // from the app's assets/ folder
ui.picture("/home/me/photo.png", 160.0, 100.0, "contain") // any file the app may read
```

```tsx
<Image source="asset:/cover.jpg" resizeMode="cover" style={{ width: 160, height: 100, borderRadius: 12 }} />
```

| Formats | png, jpeg, webp, gif (first frame), bmp |
|---|---|
| Fit | `contain`, `cover` (fills and crops), `stretch` |
| Corners | `borderRadius` clips the picture (Linux, web, Android) |
| Loading | read and decoded once per run, when a screen first names it |

## Icons

`cell:` names are built-in vector icons (`cell:search`, `cell:check`, `cell:chevron-down`, ... — [the list](api-icons.html)),
parsed by the core and drawn by every host. `.svg` files are icons too: the GPU host strokes them; Android shows
built-in icons only.

## Where `asset:/` points

| Target | Folder |
|---|---|
| Linux, Blood app | `assets/` under the current folder (start the app from its package folder) |
| Linux, TSX app | `assets/` next to the bundle |
| Android | the APK's `assets/` (`CELL_ASSETS=` when building) |
| Web | `assets/` next to `index.html` (`CELL_ASSETS=` for `build-web.sh`) |
| Windows, macOS bundles | `assets/` beside the program |

## Reading other files

A Blood app reads files with `std.fs` under the `.Fs` capability ([Sandbox and capabilities](sandbox-and-capabilities.html)).
TSX apps have no file API; `Storage` keeps small values.

## Not yet

- Remote pictures (`https://...`): download the file and pass its path (Blood has an HTTP client: [Networking](networking.html)).
- Pixel-density variants (`@2x`, `@3x`).
- Animated GIF/WebP playback, placeholders, fade-in and blur-up.
- Load and error events; an image's size before it is shown; prefetching.
- Pixel buffers drawn from memory (use [Canvas](canvas.html) for drawn graphics).
- SVG files as pictures on Android.
