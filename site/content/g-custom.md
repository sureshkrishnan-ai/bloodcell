# Your own components

## View functions

A component of your own is a function that takes `mut ui: cell.Ui` and writes others:

```blood
fn setting(mut ui: cell.Ui, key: str, title: str, hint: str, on: bool) {
    ui.row(cell.Layout { gap: 12.0, align: "center", pad: 12.0, bg: "#1c1c1e", radius: 10.0 }) { mut ui =>
        ui.col(cell.Layout { grow: true, gap: 2.0 }) { mut ui =>
            ui.label(title)
            ui.caption(hint)
        }
        ui.switch(key, "", on)
    }
}
```

```blood
setting(mut ui, "wifi", "Wi-Fi", "Join known networks", s.wifi)
setting(mut ui, "bt", "Bluetooth", "Find devices nearby", s.bt)
```

Events still come by key (`e.pressed("wifi")`), so the function needs no events of its own.

## A component with a body

Take a closure like `col` does:

```blood
fn section(mut ui: cell.Ui, title: str, body: |mut cell.Ui| -> ()) {
    ui.caption(title)
    ui.col(cell.Layout { gap: 8.0, pad: 12.0, bg: "#1c1c1e", radius: 10.0 }, body)
}
```

## Screens with styles cell.Ui lacks

For shadows, borders, margins, wrapping or absolute placing, build the screen with [FormOps](api-formops.html) and
show it with [Ui.screen](api-ui-screen.html). Events then come as `"part"` and `"edit"` with ids.

```blood
fn view(s: Self, mut ui: cell.Ui) {
    let o = cell.FormOps {}
    o.form(360.0, 240.0, "#0a0a0a", true)
    o.style(1, "flexDirection", "row")
    o.style(1, "flexWrap", "wrap")
    o.style(1, "gap", "8")
    o.style(1, "padding", "12")
    for i in 0..s.tags.len() {
        let id = (i + 2) * 1000
        o.chip(1, id, cell.FLOW, cell.FLOW, -1.0, -1.0, s.tags[i], s.on[i], "#2c2c2e", "#dc1f3a", "#f2f2f2", "#ffffff", 14.0)
    }
    ui.screen(o.ops())
}

fn on(mut s: Self, e: cell.Event) {
    if e.kind == "part" {
        let i = (e.index / 1000 - 2).to_u64()
        if i < s.on.len() { s.on[i] = !s.on[i] }
    }
}
```

`Ui.screen` replaces the whole screen, so a screen is either `cell.Ui` calls or your operations, not both.

## New recipes

A recipe is a `FormOps` function that writes elements inside one block of 1000 ids and says which parts press.
Follow the ones in `src/forms/more.blood`; keep part numbers below 1000.
