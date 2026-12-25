# Pictures and assets

## Formats

png, jpeg, webp, gif and bmp, by file name ending. SVG files are icons, not pictures.

## Where they come from

```blood
ui.picture("asset:/cover.jpg", 160.0, 100.0, "cover")     // from the app's assets folder
ui.picture("/home/me/photo.png", 160.0, 100.0, "contain") // a file
```

| Platform | `asset:/name` is read from |
|---|---|
| Linux, Blood app | `assets/name` **relative to the current folder**: start the app from its package folder |
| Linux, TSX app | `assets/name` next to the bundle |
| Android | the APK's `assets/` folder: build with `CELL_ASSETS=<your assets folder>` |

## Capabilities

`cell.run` reads files, so `main` provides `std.sys.SystemFs` and `package.blood` has `caps: [.Fs]`. Without them
the program does not compile.

## Fitting

| `fit` | Linux | Android |
|---|---|---|
| `contain` | whole picture, centred, letterboxed | `FIT_CENTER` |
| `cover` | stretched to the box | fills the box and crops (`CENTER_CROP`) |
| `stretch` | stretched to the box | `FIT_XY` |

Linux does not crop. For the same result on both, make the box the picture's shape, or use `contain`.

## Rounded pictures

The designer's Image has a `radius`; Android clips to it, Linux does not.

## Loading

Each picture file is read and decoded once per run, when a screen first names it. A file that cannot be read shows
as an empty box; there is no error event. Changing the file on disk while the app runs is not noticed.

## Remote pictures

No http pictures. Download the file yourself and pass its path.
