# State and events

A todo list, start to end. It shows how state, keys and events fit together.

## The state

```blood
namespace todo

pub struct Todo {
    items: Vec<str> = Vec.new<str>()
    done: Vec<bool> = Vec.new<bool>()
    draft: str = ""
    picked: i64 = -1
}
```

Keep only what you cannot work out. "How many are done" is worked out in the view, not stored.

## The view

```blood
impl cell.App for Todo {
    fn view(s: Self, mut ui: cell.Ui) {
        ui.col(cell.Layout { gap: 12.0, pad: 20.0 }) { mut ui =>
            ui.title("Todo")
            ui.caption("${count_done(s)} of ${s.items.len()} done")
            ui.row(cell.Layout { gap: 8.0 }) { mut ui =>
                ui.col(cell.Layout { grow: true }) { mut ui =>
                    ui.text_box("draft", s.draft, "Something to do")
                }
                ui.primary("add", "Add")
            }
            for i in 0..s.items.len() {
                ui.check("item${i}", s.items[i], s.done[i])
            }
            if s.items.len() > 0 { ui.button("clear", "Remove done") }
        }
    }
```

- Keys can be built: `"item${i}"` gives every check box its own key.
- A `for` loop writes one component per item.
- The text box sits in a growing column so it takes the room the button leaves.

## The events

```blood
    fn on(mut s: Self, e: cell.Event) {
        if e.changed("draft") { s.draft = e.text.clone() }
        if e.pressed("add") && s.draft.trim() != "" {
            s.items.push(s.draft.trim())
            s.done.push(false)
            s.draft = ""
        }
        for i in 0..s.items.len() {
            if e.pressed("item${i}") { s.done[i] = !s.done[i] }
        }
        if e.pressed("clear") { remove_done(mut s) }
    }
}

fn count_done(s: Todo) -> u64 {
    let n = 0u64
    for d in s.done { if d { n = n + 1 } }
    n
}

fn remove_done(mut s: Todo) {
    let items = Vec.new<str>()
    let done = Vec.new<bool>()
    for i in 0..s.items.len() {
        if !s.done[i] { items.push(s.items[i].clone()); done.push(false) }
    }
    s.items = items
    s.done = done
}

pub fn main() -> u8 {
    provide { std.sys.SystemFs } { provide { ui.WindowHost } { cell.run("Todo", 380.0, 560.0, Todo {}) } }
}
```

## Rules of thumb

| Do | Because |
|---|---|
| change state only in `on` | `view` cannot change it, and a screen always matches the state |
| store `e.text` for every field | fields are controlled: unstored text is put back |
| parse numbers with `?? old` | `e.text` can be anything the user typed |
| keep keys stable | a key that changes between screens loses its events |
| write overlays last | dialogs, toasts and menus draw over what comes before |

## Limits to plan for

- A column does not scroll by itself: put long content in [`ui.scroll`](c-scroll.html), or use a
  [list](c-list.html) for many rows ([Lists of items](g-lists.html)).
- State changes on user events, shortcuts and ticks ([Shortcuts and timers](api-shortcuts-timers.html)); ticks
  and shortcuts are Linux only for now.
