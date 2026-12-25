# cell.run, cell.run_themed

Open a window and run an app until the window closes.

```blood
pub fn run<S: cell.App>(title: str, w: f32, h: f32, move state: S) -> u8
    needs { ui.WindowHost, std.sys.Fs }

pub fn run_themed<S: cell.App>(title: str, w: f32, h: f32, theme: Theme, move state: S) -> u8
    needs { ui.WindowHost, std.sys.Fs }
```

| Argument | Meaning |
|---|---|
| `title` | the window title |
| `w`, `h` | the window and screen size in points |
| `theme` | the colours ([cell.Theme](api-theme.html)); `run` uses `Theme.dark()` |
| `state` | your starting state; the app owns it from now on |

## Returns

| Value | When |
|---|---|
| `0` | the window closed, or the app asked to close ([Ui.quit](api-ui-screen.html)) |
| `2` | no window could be opened |

## Capabilities

`run` needs a window (`ui.WindowHost`) and file access (`std.sys.Fs`, for pictures). Grant both in `main`:

```blood
pub fn main() -> u8 {
    provide { std.sys.SystemFs } { provide { ui.WindowHost } { cell.run("App", 400.0, 300.0, App {}) } }
}
```

and declare file access in `package.blood`: `caps: [.Fs]`.

## What it does

1. Writes the first screen (`view`) and applies it to a [Tree](api-tree.html).
2. Opens the window and loads the pictures the screen names.
3. Each frame: lays the tree out when it or the window size changed, and draws it.
4. Each press, edit, shortcut or tick: turns it into a [cell.Event](api-event.html), calls `on`, writes the screen
   again and applies only the differences ([Tree.sync](api-tree-sync.html)).

## Limits

- `cell.run` is the Linux loop. On Android the same app runs through the [JNI step](p-android-step.html), built with
  the IDE's Android deploy ([Building for Android](g-android.html)).

## Resizing, keys and ticks

| | |
|---|---|
| window resized | `w` and `h` are the starting size; when the window changes size the screen is written again at the new size and laid out again |
| keys | combinations bound with [Ui.shortcut](api-shortcuts-timers.html) arrive as `e.pressed(name)` |
| ticks | [Ui.every](api-shortcuts-timers.html) asks for `e.ticked()` events |
