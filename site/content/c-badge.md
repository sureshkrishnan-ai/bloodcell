# Badge

A small pill with a count or a word.

<figure class="shot"><img src="assets/shots/c-badge.webp" width="107" height="56" alt="Badge" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.row(cell.Layout { gap: 8.0, align: "center" }) { mut ui =>
    ui.label("Inbox")
    ui.badge("${s.unread}")
}
```

## Signature

```blood
pub fn Ui.badge(mut u: Ui, text: str)
```

The badge is 20 points tall and as wide as its text plus 8 points each side (at least 20), `accent` fill,
`on_accent` text at 12 points, semibold, fully rounded. It takes no
key and sends no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Badge** on the Basic page ([Bloodwork › Basic › Badge](../bloodwork/palette-basic.html#badge)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| a rounded box with centred text | a layout with a `GradientDrawable` and a `TextView` |

## Limits

- In `cell.Ui` it is always 20 points tall.
- In the designer, size it in the form.
