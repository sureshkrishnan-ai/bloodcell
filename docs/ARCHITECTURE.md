# Bloodcell architecture

Bloodcell gives Blood apps real native widgets: the platform's own buttons, labels and text fields, never
widgets drawn to look like them. The app describes its UI from its state (in Blood, or later in TSX); the shell
keeps the native widgets in step.

```
 app (Blood or TSX)          view(state, mut v)  ->  v.button / v.text / v.text_field ...   on(mut state, msg)
        |                                                 ^                                        ^
 engine (cell.blood)          keyed diff: create a widget the first time its key appears, set only what changed,
        |                    remove widgets whose key is gone; turn native events into the app's messages
        |                                                 |
 host (native/<platform>)    Linux: GTK 4 (cell_gtk.c)   |  later: Win32, AppKit, Android, iOS, web, terminal
```

## Rules

* **Native only.** Each component maps to the platform's own widget (GtkButton, GtkLabel, GtkEntry on Linux).
* **Blood pulls events.** The host queues what the user did; `cell.run` takes events with `next_event`. No C code
  calls back into Blood, so hosts stay small and Blood keeps control of the loop.
* **Controlled components.** A text field shows the `value` the app passes; typing sends a message (`send(text)`),
  the app stores it and passes it back. The host does not reset a field to the text it already shows (caret stays).
* **Keys.** A component's key names it across passes. Same key = same native widget.
* **Thin hosts.** A host only creates, updates, lays out and removes widgets and queues events. Behaviour lives
  in Blood.

## Host interface (C)

| Function | Does |
|---|---|
| `blood_cell_app_open(title, w, h)` | Opens the window. 0 = ok |
| `blood_cell_widget_new(kind, parent, after, text)` | 1 button, 2 text, 3 text field, 4 column, 5 row, 6 pressable; in container `parent` (0 = window) after sibling `after` (0 = first). Returns the id |
| `blood_cell_widget_place(id, after)` | Moves a widget after a sibling |
| `blood_cell_widget_set_text(id, text)` | Button label, text, or a field's value |
| `blood_cell_field_set_placeholder(id, text)` | Grey hint in an empty field |
| `blood_cell_widget_remove(id)` | Removes a widget |
| `blood_cell_next_event(&id)` | Runs the platform loop until an event: 1 click, 2 closed, 3 text changed |
| `blood_cell_event_text_len()` / `_copy(buf)` | The text of the last text event |
| `blood_cell_app_close()` | Closes the window |

Strings cross as (pointer, length), UTF-8, not NUL-terminated.

## Components

| Component | Blood | Linux |
|---|---|---|
| Button | `v.button(key, label, msg)` | GtkButton |
| Text | `v.text(key, text)` | GtkLabel (wraps) |
| TextField | `v.text_field(key, value, placeholder, send)` | GtkEntry |

## Not done yet

Layout styles (gap, padding, alignment, flex), more components (Switch, Checkbox, Slider, List, Image), styling, accessibility names, other hosts, and a TSX
runtime is working for View/Text/Input; see [TSX.md](TSX.md).
