# Native components

A native component is an element the host shows with a platform view of its own: Android's `WebView`, a map, a
camera preview. Bloodcell already does this for a few elements; adding one means touching the core's element
list, the recipe and each host.

## How the existing ones work

| Element | Android | GPU host |
|---|---|---|
| `web` | `WebView` | placeholder |
| `video` | `VideoView` | placeholder |
| `plot` | `PlotView` (our Java view) | canvas strokes |
| `code` | `CodeView` | drawn text |
| `image` with a `cell:` icon | `IconView` | strokes |

The core lays the element out like any box; the host creates its view at the frame the core gives it and passes
props (`src`, `value`, ...) through. Input comes back as edits on the element's id.

## Adding one

1. A recipe in `src/forms/` that creates the element (`o.create(id, "map")`) and sets its props.
2. A `cell.Ui` call in `src/app/` and, if it reports input, a case in `Ui.event_of_edit`.
3. Android: a case in `Mounter.java` that makes the view and applies the props.
4. GPU host: a drawing in `src/hosts/gpu/draw.blood`, or a placeholder.
5. A Gallery entry and a page.

## Not yet

- Registering a component from an app without changing Bloodcell (a `nativeComponent(name, spec)` registry with
  props, events and commands).
- Commands to a native view from the app (play, reload, zoom).
- iOS, Windows and macOS platform views inside the GPU host's window.
