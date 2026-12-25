# Device and environment

## The screen's size

`view` gets the size it is laid out for as `ui.w` and `ui.h` (points). The view is written again when the window
changes size, so a layout can switch shapes:

```blood
let wide = ui.w >= 700.0
if wide {
    ui.row(cell.Layout { grow: true }) { mut ui =>
        ui.list("mail", "Inbox\nSent\nArchive", s.sel, -1.0)
        ui.style("width", "220")
        ui.col(cell.Layout { pad: 20.0, grow: true }) { mut ui => ui.label("Running on ${os_name()}, ${ui.w} points wide") }
    }
} else {
    ui.col(cell.Layout { pad: 16.0, gap: 8.0 }) { mut ui =>
        ui.segmented("mail", "Inbox\nSent\nArchive", s.sel)
        ui.label("Running on ${os_name()}, ${ui.w} points wide")
    }
}
```

TSX: `windowSize()` returns `{ width, height }` (read once at the start on Linux).

## Dark and light

Blood apps choose with `cell.run` (dark) or `cell.run_themed(..., cell.Theme.light(), ...)`; `ui.theme.dark` tells a view
which it is. TSX apps read `colorScheme()` (from `CELL_SCHEME` or the desktop's setting) and may `setColorScheme`.
See [Theming](g-theming.html).

## The platform

`std.os.target()` is `.Linux` (also Android), `.MacOs`, `.Windows` or `.Wasm`
([Platform-specific code](platform-specific.html)). TSX: `platform.os`, `platform.formFactor`, `platform.select`.

## The app's data

A Blood app stores files where it likes with `std.fs` (`.Fs` capability); on Linux use `~/.local/share/<app>`. TSX
apps use `Storage` (kept in `~/.local/share/bloodcell-storage.json`).

## Pixel density

Everything is in points; hosts scale to the screen's density (Android's density, the browser's
`devicePixelRatio`, the desktop's scale).

## Not yet

- The user's text size, language and region, time zone and reduced-motion settings.
- Safe areas (`safeArea()` returns zeros).
- Following the desktop's dark/light setting while the app runs.
- Events when the app goes to the background or wakes from sleep.
- An app data directory API that is the same on every platform.
