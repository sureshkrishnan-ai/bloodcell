# Testing layout

The core needs no window: screens, layout and diffs run in plain Blood tests. Bloodcell's own tests are in
`src/core/core_tests.blood`.

## A frame test

```blood
test "a primary button fills its column" {
    let o = cell.FormOps {}
    o.form(300.0, 200.0, "#000000", true)
    o.style(1, "padding", "10")
    o.button(1, 2000, cell.FLOW, cell.FLOW, -1.0, 36.0, "Save", "#dc1f3a", "#ffffff", 14.0, true, 8.0)
    let t = cell.Tree {}
    t.apply_ops(o.ops())
    let f = t.layout(300.0, 200.0, cell.Metrics {})
    let b = f.frames[t.find(2000)]
    assert b.x == 10.0 && b.y == 10.0 && b.w == 280.0 && b.h == 36.0
}
```

- `Tree.layout` takes the window size and a [Metrics](api-metrics.html); `cell.Metrics {}` uses the built-in font
  table, the same every run.
- Frames are indexed by slot: `t.find(id)`.
- Compare floats with a small tolerance when sizes come from text.

## Testing a whole cell.Ui view

Build the screen as `cell.run` does (Bloodcell's own tests live in `namespace cell`; from your package, this
uses the `Ui` struct's fields directly):

```blood
fn screen_of(s: Counter) -> str {
    let u = cell.Ui { w: 360.0, h: 400.0 }
    u.ops.form(u.w, u.h, u.theme.bg, u.theme.dark)
    u.ops.style(1, "flexDirection", "column")
    cell.App.view(s, mut u)
    u.ops.ops()
}

test "the count shows" {
    let ops = screen_of(Counter { count: 41 })
    assert ops.contains("41")
}
```

## Testing events

`Ui.event_of_press(id)` gives the event a press would. Blocks are numbered in the order the view writes
components, rows and columns included. In the counter of [Your first app](first-app.html): the column is 2000, the
caption 3000, the title 4000, the row 5000, − 6000 and + 7000.

```blood
let e = u.event_of_press(7000)
assert e.kind == "press" && e.key == "plus"
```

## Testing the diff

```blood
test "the same screen again changes nothing" {
    let t = cell.Tree {}
    let _ = t.sync(screen_of(Counter {}))
    assert t.sync(screen_of(Counter {})) == ""
}
```

## Running

```sh
blood test
```

On a CPU without AVX2 the Blood compiler runs under `qemu-x86_64 -cpu max`; tests then take a while to build.
