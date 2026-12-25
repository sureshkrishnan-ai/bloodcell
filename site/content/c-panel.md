# Panel

A coloured, rounded box in a designer form, to group controls. Clickable when you bind `on_click`.

<figure class="shot"><img src="assets/shots/c-panel.webp" width="276" height="146" alt="Panel" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). Drawn with FormOps.panel, as the designer does.</figcaption></figure>

## In Bloodwork

Also on Bloodwork's Tool Palette: **Panel** on the Basic page ([Bloodwork › Basic › Panel](../bloodwork/palette-basic.html#panel)). Its properties, events and form fields are there.

## Recipe

```blood
pub fn FormOps.panel(mut o: FormOps, parent: u64, id: u64, x: f32, y: f32, w: f32, h: f32,
                     bg: str, radius: f32, border: str, press: bool)
```

## In Blood code

`cell.Ui` has no panel call: use a [column with `bg` and `radius`](c-col-row.html), or a [card](c-card.html).

## On each host

| Linux | Android |
|---|---|
| a rounded box with an optional 1-point border | a `FrameLayout` with a `GradientDrawable` (fill, radius, stroke) |
