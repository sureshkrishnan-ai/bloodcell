# cell.Event

What the user did. `on` gets one per event.

```blood
pub struct Event {
    kind: str = ""
    key: str = ""
    text: str = ""
    index: i64 = -1
}

pub fn Event.pressed(e: Event, key: str) -> bool     // kind == "press"  && key matches
pub fn Event.changed(e: Event, key: str) -> bool     // kind == "change" && key matches
pub fn Event.chosen(e: Event, key: str) -> bool      // kind == "choose" && key matches
pub fn Event.ticked(e: Event) -> bool                // kind == "tick"
```

## Kinds

| `kind` | Test | Details | Sent by |
|---|---|---|---|
| `"press"` | `e.pressed(key)` | | button, primary, link, toggle, chip, check, switch, radio, expander, popover (×), empty_state (its button); a dialog's or command palette's dim; a [shortcut](api-shortcuts-timers.html) (its name) |
| `"change"` | `e.changed(key)` | the new value in `e.text` | text_box, text_area, password, search, number, slider, calendar, date_picker, time_field, combobox, color_picker, otp, command_palette (the query) |
| `"choose"` | `e.chosen(key)` | the index in `e.index` | segmented, select, tabs, list, table, tree, pagination, breadcrumb, steps, menu, rating, dialog, accordion, toggle_group, toolbar, nav_bar, sheet, command_palette, combobox, carousel |
| `"tick"` | `e.ticked()` | | the timer of [Ui.every](api-shortcuts-timers.html) |
| `"part"` | `e.kind == "part"` | the element id in `e.index` | a press on an element with no key (for example under [Ui.screen](api-ui-screen.html)) |
| `"edit"` | `e.kind == "edit"` | the id in `e.index`, the text in `e.text` | an edit of an element with no key |

## Values come as text

`e.text` is always a string. Parse numbers with a fallback:

```blood
if e.changed("qty") { s.qty = std.num.parse_f64(e.text) ?? s.qty }
if e.changed("volume") { s.volume = (std.num.parse_f64(e.text) ?? s.volume.to_f64()).to_f32() }
```

## What `index` holds

| Component | `e.index` |
|---|---|
| segmented, select, tabs, list, table, breadcrumb, steps, menu, dialog | the item from 0 |
| tree | the line in `items`, from 0, counting hidden lines |
| pagination | the page from 0 |
| rating | the stars, 1 … count |
| toolbar | the line in `items`, separators counted |
| nav_bar | `-1` for back, else the action's line |
| sheet | the button, `-1` for the dim |
| command_palette, combobox | the line in `items` (not the place in the filtered list) |
| carousel | the picture to show, wrapping round the ends |

## Events that do not reach `on`

The `Ui` handles these itself and sends nothing: opening and closing a select, menu or date picker; ‹ › on a
calendar; a tree's chevron. A press on a part with no meaning (a dialog's card, a label) sends nothing.

## Not yet

- No raw key events (only bound shortcuts), no focus events.
- No long press, hover or scroll events.
- On Android: no shortcuts and no ticks yet.
