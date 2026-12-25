# Debugging

## Nothing happens on a press

| Check | Why |
|---|---|
| the key in `view` and in `on` are the same string | `"save"` and `"Save"` differ |
| you test the right kind | a list sends `chosen`, a text box `changed`, a button `pressed` |
| the state is stored | fields are controlled: an unstored change is put back |
| a dialog is not open | an open dialog takes every press |
| the component sends events at all | labels, badges, pictures, alerts, progress send none |

## A field loses what I type

`on` does not store `e.text`. Add `if e.changed("name") { s.name = e.text.clone() }`.

## A field loses focus while typing

Something before it in the view appears or goes as you type (a message, an expander). Ids after it shift. Keep
the line and make it empty instead ([Inputs](g-inputs.html)).

## Pictures do not show

| Check | Why |
|---|---|
| you started the app from its package folder | `asset:/` is read from `assets/` under the current folder |
| the file name ends in a picture extension | `.svg` is an icon, not a picture |
| `main` provides `std.sys.SystemFs` | otherwise the build fails |
| on Android, `CELL_ASSETS` was set | the folder must be in the APK |

## The screen is cut off

A column does not scroll by itself. Put the long part in [`ui.scroll`](c-scroll.html), or move long content into a
list, table or tree.

## Looking at the operations

A screen is text. Print it to see what a view wrote:

```blood
let u = cell.Ui {}
cell.App.view(state, mut u)
std.sys.Stdio.eprintln(u.ops.ops())
```

Each line is one [operation](operations.html): `c` create, `a` add, `y` style, `p` prop, `t` text.

## TSX apps

| Call | Gives |
|---|---|
| `__cell.logs()` | `console` output |
| `__cell.gaps()` | features the app called that Bloodcell does not have yet |
| `__cell.tree()` | the tree, one node per line |
| `__cell.report()` | node count, texts on screen, logs, gaps |

The GPU host prints logs and errors to standard error after every event.

## Android

```sh
adb logcat -s cell
```

Each step logs its event and its times. `Blood step failed` means the JNI call returned nothing. A saved state that
no longer decodes (after you changed the form) does not fail: the form starts fresh.

## The debugger

In the Bloodwork, F9 runs under gdb; F5 sets a breakpoint on a `.blood` line, F7 and F8 step. Variable values are
**later** (Blood does not emit them yet).
