# Ui.screen and Ui.quit

Two calls that act on the whole screen.

## Ui.screen

```blood
pub fn Ui.screen(mut u: Ui, ops: str)
```

Replaces the screen with ready-made [screen operations](operations.html). This is how a designer form runs as a
`cell.App`: its generated `ops()` writes the form, and its view is one line.

```blood
impl cell.App for MainForm {
    fn view(s: MainForm, mut ui: cell.Ui) { ui.screen(s.ops()) }
    fn on(mut s: MainForm, e: cell.Event) {
        if e.kind == "part" { s.press(e.index.to_u64()) }
        if e.kind == "edit" { s.edit(e.index.to_u64(), e.text) }
    }
}
```

With `screen`, the `Ui` knows no keys, so events come as raw ids:

| `e.kind` | `e.index` | `e.text` |
|---|---|---|
| `"part"` | the id pressed | |
| `"edit"` | the id edited | the new text |

Work out which control and which part with `id / 1000 * 1000` and `id % 1000` ([Ids and parts](ids-and-parts.html)).

Use `screen` when you want styles `cell.Ui` does not offer: build the operations with
[FormOps](api-formops.html) yourself.

```blood
fn view(s: Self, mut ui: cell.Ui) {
    let o = cell.FormOps {}
    o.form(400.0, 300.0, "#0a0a0a", true)
    o.button(1, 2000, 20.0, 20.0, 120.0, 40.0, "Hello", "#dc1f3a", "#ffffff", 15.0, true, 20.0)
    o.style(2000, "boxShadow", "0 2px 8px #00000080")
    ui.screen(o.ops())
}
```

`screen` replaces everything written before it on that screen; mixing it with other calls does not work.

## Ui.quit

```blood
pub fn Ui.quit(mut u: Ui)
```

Asks the host to close the window once this screen is shown. Call it from `view` when your state says so:

```blood
fn view(s: Self, mut ui: cell.Ui) {
    …
    if s.done { ui.quit() }
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("exit") { s.done = true }
}
```

`cell.run` then returns 0. On Android, a form's `close()` finishes the screen the same way (operation `Q`).
