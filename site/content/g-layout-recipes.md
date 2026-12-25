# Layout recipes

Common screen shapes in `cell.Ui`. All use rows, columns and spacers; see [Layout](layout.html) for the rules.

## A toolbar

```blood
ui.row(cell.Layout { gap: 8.0, align: "center", pad: 8.0, bg: "#1c1c1e" }) { mut ui =>
    ui.icon("cell:menu", 18.0)
    ui.title("Inbox")
    ui.spacer()
    ui.menu("more", "", "Settings\nAbout")
}
```

## Label and value on one line

```blood
ui.row(cell.Layout { justify: "between", align: "center" }) { mut ui =>
    ui.label("Total")
    ui.label("€ 12.40")
}
```

## Buttons at the end

```blood
ui.row(cell.Layout { gap: 8.0, justify: "end" }) { mut ui =>
    ui.button("cancel", "Cancel")
    ui.primary("ok", "OK")
}
```

## Buttons that keep their width in a column

Children of a column stretch across it. Stop that with `align`:

```blood
ui.col(cell.Layout { gap: 8.0, align: "start" }) { mut ui =>
    ui.button("a", "Short")
    ui.button("b", "A longer one")
}
```

## Centred content

```blood
ui.col(cell.Layout { grow: true, justify: "center", align: "center", gap: 12.0 }) { mut ui =>
    ui.spinner()
    ui.caption("Loading")
}
```

## Content at the top, a button at the bottom

```blood
ui.col(cell.Layout { grow: true, pad: 20.0, gap: 12.0 }) { mut ui =>
    ui.title("Welcome")
    ui.label("Three short steps.")
    ui.spacer()
    ui.primary("start", "Start")
}
```

## A field next to a button

```blood
ui.row(cell.Layout { gap: 8.0, align: "center" }) { mut ui =>
    ui.col(cell.Layout { grow: true }) { mut ui => ui.text_box("q", s.q, "Search") }
    ui.primary("go", "Go")
}
```

A field on its own in a row is 160 points wide; the growing column lets it take the room.

## A sidebar

```blood
ui.split(0.3, { mut ui =>
    ui.col(cell.Layout { pad: 12.0, gap: 8.0 }) { mut ui => ui.list("nav", s.sections, s.section, 400.0) }
}, { mut ui =>
    ui.col(cell.Layout { pad: 16.0, gap: 12.0 }) { mut ui => page(s, mut ui) }
})
```

## A fixed-width side column

```blood
ui.row(cell.Layout { grow: true }) { mut ui =>
    ui.col(cell.Layout { width: 220.0, pad: 12.0, bg: "#141414" }) { mut ui => … }
    ui.col(cell.Layout { grow: true, pad: 16.0 }) { mut ui => … }
}
```

## A grid of cards

There is no wrap in `cell.Layout`. Write rows of a fixed count:

```blood
let per = 3u64
let i = 0u64
while i < s.cards.len() {
    ui.row(cell.Layout { gap: 12.0 }) { mut ui =>
        for j in i..i + per {
            ui.col(cell.Layout { grow: true }) { mut ui =>
                if j < s.cards.len() { ui.card { mut ui => ui.label(s.cards[j]) } }
            }
        }
    }
    i = i + per
}
```

## When it does not fit

Wrap the long part in `ui.scroll(cell.Layout { gap: 12.0 }) { mut ui => … }`: it takes the room left and scrolls.
Or make long content a list, a table or a tree with a height, split it into tabs, or open
the window taller.
