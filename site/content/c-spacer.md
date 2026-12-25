# Spacer

Empty space that takes the room left, pushing what follows to the end.

<figure class="shot"><img src="assets/shots/c-spacer.webp" width="400" height="72" alt="Spacer" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.row(cell.Layout { align: "center" }) { mut ui =>
    ui.button("back", "Back")
    ui.spacer()
    ui.primary("next", "Next")
}
```

## Signature

```blood
pub fn Ui.spacer(mut u: Ui)
```

A `view` with `flexGrow: 1`. Two spacers share the room equally, so a component between two spacers is centred.

```blood
ui.row(cell.Layout {}) { mut ui =>
    ui.spacer()
    ui.label("Centred")
    ui.spacer()
}
```

## In a column

In a column a spacer pushes what follows to the **bottom**, but only when the column is taller than its content:
give the column `grow: true` or a `height`.

## Limits

- No fixed-size gap. Use `gap` on the container, or an empty `ui.col(cell.Layout { height: 20.0 }) { mut ui => }`.
