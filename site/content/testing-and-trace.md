# Testing and trace

## Tests in Blood

`test` blocks run with `blood test`. Because the core is plain Blood, a whole screen can be tested without a window:
write it, apply it to a tree, lay it out, and check the frames.

```blood
test "the Save button sits right of the field" {
    let o = cell.FormOps {}
    o.create(1, "view")
    o.line("R\t1")
    o.style(1, "flexDirection", "row")
    o.style(1, "class", "gap-2 p-4")
    o.create(2, "input")
    o.style(2, "flex", "1")
    o.add(1, 2)
    o.create(3, "view")
    o.style(3, "width", "80")
    o.add(1, 3)
    let t = cell.Tree {}
    t.apply_ops(o.ops())
    let f = t.layout(400.0, 100.0, cell.Metrics {})
    assert f.frames[t.find(3)].x > f.frames[t.find(2)].x
}
```

More in [Testing layout](g-testing.html): a whole `cell.Ui` view, events (`Ui.event_of_press`), the diff.
Bloodcell's own tests are in `src/core/core_tests.blood` and `src/forms/more4_tests.blood`.

## Testing events

Write the screen with a `cell.Ui`, turn a press on an element id into an `Event` with `ui.event_of_press(id)`, call
your app's `on`, and check the state. No window, no host.

## Performance trace

`tools/perf/perf.py` measures a built app the same way every time ([Performance](g-performance.html),
[Performance numbers](perf.html)). Android logs the time of each step (Blood) and each view update (Java).

## Not yet

- A test runner that plays taps and typing against a running app (`press:<id>`, `type:<text>` work for TSX
  bundles headless with `tools/run-bundle.mjs` under Bun).
- Faking the network and the clock for app tests (Blood's `needs` services make it possible; no helpers yet).
- `testID` props for UI tests, a per-frame trace (`--trace`) and an on-screen frame-rate meter.
