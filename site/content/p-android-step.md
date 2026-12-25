# The JNI step

One call per event between Java and Blood: `static native byte[] step(byte[] input)` in `dev.bloodcell.Native`,
exported by Blood as `Java_dev_bloodcell_Native_step`. Bytes in and out are UTF-8. No C code: JNI goes through
Blood's own `jni` package.

## In

```
STATE\nEVENT\nENV
```

| Part | Is |
|---|---|
| `STATE` | the app's state from the last step, one line (`""` at first: a new state) |
| `EVENT` | `open`, `press ID`, or `edit ID TEXT` (new lines in `TEXT` are sent as `\u0002`) |
| `ENV` | the screen in dp (`W H`), the 95 regular widths, the 95 semibold widths and the line height, separated by vertical bars |

## Out

```
STATE\nOPS\u0001FRAMES
```

| Part | Is |
|---|---|
| `STATE` | the new state, one line of JSON: a form's fields, or for a `cell.Ui` app `{ state, open, memo }` (the app's state and what the `Ui` remembers) |
| `OPS` | the whole screen as [operations](operations.html) |
| `FRAMES` | `id x y w h` per element, `S id x y w h` per scroll view's content, laid out by the core |

## What Blood does in a step

| | Designer form | `cell.Ui` app |
|---|---|---|
| 1 | decodes the form (`std.json.decode`; a state that does not decode starts fresh) | decodes `{ state, open, memo }` the same way |
| 2 | `press` → the form's `press(id)`; `edit` → `edit(id, text)` | writes the screen as it was, so `Ui.event_of_press` / `event_of_edit` can say what the id means, then calls `on` |
| 3 | writes the screen (`ops()`) | writes the screen again at the phone's size in dp (`view`, then `Ui.finish`) |
| 4 | lays it out with the phone's font table at the form's size | the same, at the screen's size |

There are no `tick` events, and the Mounter ignores the shortcuts (`K`), so `Ui.every` and `Ui.shortcut` do
nothing on Android yet.

## State on the Java side

`MainActivity` keeps `STATE` as a string and saves it in `onSaveInstanceState`. Rotation does not restart the
activity (`configChanges` covers orientation and screen size).

## Timing

`MainActivity` logs `step '<event>': blood N us, mount M us` to the `cell` tag.
