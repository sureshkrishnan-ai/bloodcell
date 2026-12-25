# cell.App

The trait your state implements (in `src/app/ui.blood`, so Android builds use it without the desktop loop). It has
two functions: how the state looks, and what each event does to it.

```blood
pub trait App {
    fn view(s: Self, mut ui: cell.Ui)
    fn on(mut s: Self, e: cell.Event)
}
```

## view

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { pad: 24.0, gap: 12.0 }) { mut ui =>
        ui.title("${s.count}")
        ui.primary("plus", "+")
    }
}
```

- Writes the **whole screen** from the state, every time.
- Reads the state; never changes it (`s` is not `mut`).
- Runs once at start and once after every event.

## on

```blood
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("plus") { s.count = s.count + 1 }
}
```

- The only place your state changes.
- Called once per event the app should see. Presses that only open a drop-down or change a calendar's month are
  handled inside the `Ui` and do not reach `on`.
- After it returns, `view` runs again and only what changed is applied to the window.

## The state

Any Blood struct. Give its fields defaults so `MyState {}` is the starting state:

```blood
pub struct Todo {
    items: Vec<str> = Vec.new<str>()
    draft: str = ""
    picked: i64 = -1
}
```

## Running it

```blood
pub fn main() -> u8 {
    provide { std.sys.SystemFs } { provide { ui.WindowHost } { cell.run("Todo", 400.0, 600.0, Todo {}) } }
}
```

See [cell.run](api-run.html). For Android, the IDE builds the same `impl cell.App` ([Building for Android](g-android.html)). A designer form implements `cell.App` in its generated host file, with
`ui.screen(s.ops())` as its view ([Ui.screen](api-ui-screen.html)).
