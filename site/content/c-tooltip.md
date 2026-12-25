# Tooltip (Hint)

A small dark label with a short text. The designer calls it **Hint**.

<figure class="shot"><img src="assets/shots/c-tooltip.webp" width="176" height="62" alt="Tooltip (Hint)" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). Drawn with FormOps.tooltip, as the designer does.</figcaption></figure>

## In Bloodwork

Also on Bloodwork's Tool Palette: **Hint** on the Feedback page ([Bloodwork › Feedback › Hint](../bloodwork/palette-feedback.html#hint)). Its properties, events and form fields are there.

## In Blood code

`cell.Ui` has no tooltip call. The recipe is there for your own screens:

```blood
pub fn FormOps.tooltip(mut o: FormOps, parent: u64, id: u64, x: f32, y: f32, w: f32, h: f32,
                       text: str, shown: bool, bg: str, color: str)
```

A [caption](c-label.html) next to the control does the same job in a `cell.Ui` screen.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Limits

- It does not appear on hover by itself: your code shows and hides it. For a hint that appears while the pointer rests on its trigger (a long press on a phone), use [`ui.hover_tip`](c-hover-card.html).
