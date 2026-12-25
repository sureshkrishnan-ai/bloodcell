# Photos

Albums in a grid and a viewer. A [Bloodcell](../../README.md) app, written in Blood with `cell.Ui`: the same code runs as a Linux window,
an Android app and a web page.

Albums of pictures in a grid you can make bigger or smaller, and a viewer with next and previous, a slideshow, fit or fill, details and favourites. The Linux app shows its sample albums and the folders in `~/Pictures` (or a folder you name: `photos <folder>`); the web and Android builds show the samples.

| Desktop | Phone width | Web |
|---|---|---|
| ![Photos on the desktop](docs/photos-desktop.webp) | ![Photos at phone width](docs/photos-phone.webp) | ![Photos in the browser](docs/photos-web.png) |

Light by default; it follows the system's light or dark setting (`CELL_SCHEME=light|dark` forces one). Dark:

![Photos in the dark theme](docs/photos-desktop-dark.webp)

## What it does

- All photos, Favourites and each album (a folder) with its count
- A grid of thumbnails, two to eight across (Ctrl + / Ctrl −), with search
- The viewer: ‹ › and the arrow keys, Fit or Fill, a slideshow (a photo every 3 seconds), the details (album, size, date, file)
- Favourites (♥ or F), kept in a file
- Twelve sample pictures in three albums, made by this repository's own code (`tools/make-samples.py`): no one else's photos

## Keys (desktop)

| Keys | |
|---|---|
| ← / → | previous / next photo |
| F | favourite |
| Space | slideshow |
| I | details |
| Esc | back to the album |
| Ctrl + / Ctrl − | bigger / smaller thumbnails |

## Data

Favourites: `~/.local/share/bloodcell/photos/favourites.txt` (`BLOODCELL_DATA=<dir>`: `<dir>/photos/`; with it set, `~/Pictures` is not read). Pictures are only read, never changed.

## Code

| File | |
|---|---|
| `main.blood` | albums, the grid, the viewer, events and `main` (reading the folders) |
| `assets/photos/` | the sample albums |
| `tools/make-samples.py` | how the samples were made (Pillow) |
| `look.blood` | shared look |

Components: `picture` (thumbnails with `cover`, the viewer with `contain` / `cover`), `grid` of `tap_col` tiles, `tap_row` albums, `search`, `toggle`, `empty_state`, `toast`, `nav_stack` (phone), `Ui.every` (slideshow), `Ui.shortcut` (arrows, F, Space, I), `Ui.save`.

`Photos` holds the pictures (`Pic`: source, name, album, size, time), the album and search, the open picture and the favourites. `main` reads the folder (and its folders, one level down, as albums) and adds the pictures to the samples; the grid and viewer are functions of that list (`shown`, `step`).

## Tests

`blood test` in this folder runs:

- samples, albums and the grid's filters (`main.blood`)
- the viewer steps round the album and favourites stick (`main.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.1 MB |
| Start to window | 207 ms |
| Memory (resident) | 245.8 MB |
| Memory (peak) | 245.8 MB |
| CPU while idle | 0.6 % |
| Web (surface.wasm) | 1.6 MB |
| Android APK | 1.3 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh photos linux      # -> apps/photos/.bloodwork/bin/photos
apps/build.sh photos web        # -> apps/photos/.bloodwork/web/site (serve the folder over http)
apps/build.sh photos android    # -> apps/photos/.bloodwork/android/photos.apk (id dev.bloodcell.photos)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Photos` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/photos && blood test`.

## Known gaps

- At most 400 pictures from your folders, one folder level down
- No editing, rotating or deleting
- Thumbnails are the full pictures scaled by the GPU (large folders use memory)

## Licence

MIT, as the rest of Bloodcell.
