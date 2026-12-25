# GPU host

The Linux host's functions (`src/hosts/gpu`). Blood apps reach it through `cell.run`; you need these only to run a
TSX bundle or to write your own loop.

## run_gpu

```blood
pub fn run_gpu(title: str, w: f32, h: f32, bundle: str, runtime_dir: str, storage_path: str) -> u8
    needs { ui.WindowHost, Js, std.sys.Fs, std.sys.Env }
```

Opens a window and runs a compiled TSX app.

| Argument | Is |
|---|---|
| `bundle` | the app's JavaScript module; its `assets/` folder sits next to it |
| `runtime_dir` | Bloodcell's `runtime/` folder |
| `storage_path` | the JSON file `Storage` is kept in |

Returns 0 when the window closes, 1 when the app failed to load, 2 without a window. Before loading the app it sets
the scheme (`CELL_SCHEME`, else the desktop's `color-scheme`) and the form factor (`CELL_FORMFACTOR`: `desktop`,
`phone`, `tablet`), and sends one `resize` with the window size.

After each event it runs due timers, applies the operations the app queued, writes `Storage` when it changed and
asks for the next timer tick. Between changes and drawing it reports new boxes to `onLayout` handlers (up to three
rounds, so a handler that keeps changing the screen cannot loop).

## GpuMsg

```blood
pub enum GpuMsg {
    Tick
    Press(u64)                  // element id
    Edit(u64, str)              // element id, new text
    Key(str)                    // a bound shortcut ("mod+s")
    EditFocus(u64, str, ui.Id)  // a text area's new text, and the line to move the keyboard to
    Focus(ui.Id)                // move the keyboard to another line of a text area
}
```

## Drawing

```blood
pub fn draw_with(t: Tree, lay: Frames, mut v: ui.View<GpuMsg>)
pub fn draw_tree(t: Tree, mut v: ui.View<GpuMsg>)
```

`draw_with` draws a tree with a layout the host already has; `draw_tree` lays out first. Both bind the tree's
keyboard shortcuts (`Tree.keys`, from operation `K`) to the window as `GpuMsg.Key`. See [Drawing on Linux](p-linux-drawing.html).

## Pictures and icons

```blood
pub fn load_images(mut t: Tree, mut sh: ui.Window) needs { ui.WindowHost, std.sys.Fs }
pub fn draw_icon(mut c: ui.canvas.Ctx, icon: Icon, w: f32, h: f32, ink: ui.Color)
```

`load_images` decodes the pictures the tree asks for (`wanted_images`) with Blood's `image` package and uploads
them to the window once each; a file that cannot be read stores 0 and draws as an empty box.
