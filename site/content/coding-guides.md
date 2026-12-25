# Coding guides

How to structure a Bloodcell app so it stays fast and easy to change.

## Files of a Blood app

```
apps/notes/
  package.blood       name, entry, caps, deps
  notes.blood         the state struct, impl cell.App (view, on), main
  view_list.blood     view functions for one part of the screen
  store.blood         loading and saving (std.fs), no UI
  assets/
```

Every file starts with the same `namespace notes`. Keep data code (parsing, saving, calculating) out of view
functions so it can be tested without a window.

## State

- One struct holds everything the screen shows. Group related fields into sub-structs once it grows past
  a few dozen fields (`MoreState`, `AppState` in the Gallery); Android's JSON bridge derives `std.Json` for the
  state, and very large structs are slow to derive.
- Store what the user types in `on` (`if e.changed("name") { s.name = e.text.clone() }`), or the next screen puts
  the old text back.
- Derived values are functions of the state, computed in `view`. Do not store what you can compute.

## Views

- `view` only reads. It never changes the state, reads files or starts work.
- Make a function per part of the screen; pass it the values it shows, not the whole state, when you can.
- Keys are names you choose; make them unique per kind of event and stable across screens. In lists, build them
  from the item's id (`"del${item.id}"`), not its position, if items can move.
- Ids count from the top of the screen. When one page replaces another with a different set of components, start
  it on fresh ids (the Gallery's `fresh_ids`) so the tree rebuilds it instead of reusing the last page's elements.

## Events

- `on` is a list of `if e.pressed(..)`, `e.changed(..)`, `e.chosen(..)` checks. Keep each branch short; call a
  function for real work.
- Timers: ask with `ui.every(ms)` in `view` only while you need them, and count ticks in the state.

## Long work

`on` runs on the UI thread. Work that takes more than a few milliseconds (a big file, the network) blocks the
window. Today: keep it small, or split it over ticks. A background-task API is on the [Roadmap](roadmap.html).

## Lists and big data

Use [`virtual_list`](c-virtual-list.html) above a few hundred rows; it makes only the rows on screen. Keep sorted
or filtered copies in the state rather than sorting in every `view`.

## Naming

- Struct fields and keys in plain words: `due`, `email`, `sel`; booleans as adjectives (`open`, `agree`).
- One namespace per app; helpers private unless another file needs them.

## Tests

Test the data code with `test "..." { ... }` blocks next to it; test screens with the core's tree and layout
([Testing and trace](testing-and-trace.html)).

## For coding agents

- Read the signature of a `cell.Ui` call in `src/app/ui*.blood` before using it; do not guess arguments.
- Run `blood check` in the app's folder after each change.
- Never add a component for one app's domain; compose existing ones and keep domain logic in the app.
