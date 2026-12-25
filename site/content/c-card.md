# Card

A raised, rounded column.

<figure class="shot"><img src="assets/shots/c-card.webp" width="400" height="161" alt="Card" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.card { mut ui =>
    ui.title("Coffee")
    ui.caption("Arabica, medium roast")
    ui.primary("buy", "Buy")
}
```

## Signature

```blood
pub fn Ui.card(mut u: Ui, body: |mut Ui| -> ())
```

The same as `ui.col(cell.Layout { gap: 8.0, pad: 14.0, bg: theme.raised, radius: 12.0 }, body)`.

## Variations

For other spacing or colours, write the column yourself:

```blood
ui.col(cell.Layout { gap: 4.0, pad: 10.0, bg: "#1c1c1e", radius: 8.0 }) { mut ui => … }
```

## On each host

| Linux | Android |
|---|---|
| a rounded box | a `FrameLayout` with a rounded `GradientDrawable` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Card** on the Layout page ([Bloodwork › Layout › Card](../bloodwork/palette-layout.html#card)). Its properties, events and form fields are there.

## Limits

- No shadow or border in `cell.Ui`. TSX can set `boxShadow` (blur only) and `borderWidth`.
