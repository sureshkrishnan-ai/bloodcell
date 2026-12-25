# Your first app

A Bloodcell app is three things: **state**, a **view** of it, and what each **event** does to it. This is the
counter from `examples/counter`.

## The state

```blood
pub struct Counter {
    count: i64 = 0
    step: f64 = 1.0
    name: str = ""
    loud: bool = false
}
```

Plain Blood data with defaults. Bloodcell never owns your state; it asks you to draw it and tells you what
happened.

## The view

```blood
impl cell.App for Counter {
    fn view(s: Self, mut ui: cell.Ui) {
        ui.col(cell.Layout { gap: 14.0, pad: 24.0 }) { mut ui =>
            ui.caption(if s.name == "" { "Counter" } else { "${s.name}'s counter" })
            ui.title(if s.loud { "${s.count}!" } else { "${s.count}" })
            ui.row(cell.Layout { gap: 8.0 }) { mut ui =>
                ui.button("minus", "−")
                ui.primary("plus", "+")
                ui.spacer()
                ui.button("reset", "Reset")
            }
            ui.divider()
            ui.text_box("name", s.name, "Your name")
            ui.number("step", s.step, 1.0)
            ui.switch("loud", "Loud", s.loud)
        }
    }
```

`view` writes the whole screen from the state, top to bottom. `ui.col` and `ui.row` lay their children out in a
column or a row; each component takes a **key** you choose (`"plus"`), which comes back in events.

## The events

```blood
    fn on(mut s: Self, e: cell.Event) {
        let by = s.step.to_i64()
        if e.pressed("plus") { s.count = s.count + by }
        if e.pressed("minus") { s.count = s.count - by }
        if e.pressed("reset") { s.count = 0 }
        if e.pressed("loud") { s.loud = !s.loud }
        if e.changed("name") { s.name = e.text.clone() }
        if e.changed("step") { s.step = std.num.parse_f64(e.text) ?? s.step }
    }
}
```

`on` is the only place your state changes. After it returns, Bloodcell calls `view` again and shows only what
changed.

## Run it

```blood
pub fn main() -> u8 {
    provide { std.sys.SystemFs } { provide { ui.WindowHost } { cell.run("Counter", 360.0, 380.0, Counter {}) } }
}
```

`cell.run` opens a window of 360 × 380 points and runs until it closes. `provide { ui.WindowHost }` is Blood's way
of granting the program a window, and `provide { std.sys.SystemFs }` lets it read pictures: capabilities are
explicit in Blood. The package declares the file access too: `caps: [.Fs]` in `package.blood`.

Whole apps built the same way: the [Apps gallery](apps.html). Next: [The app loop](app-loop.html) explains what happens between `view` and `on`; [Components](components.html)
lists every component; [State and events](g-state.html) shows bigger apps.
