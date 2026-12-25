# Status badge

A small label for a state: paid, pending, failed, online. Five kinds, four styles. The plain [badge](c-badge.html)
is for counts.

See it live in the [Gallery](gallery.html) (Badge).

```blood
ui.row(cell.Layout { gap: 8.0, align: "center" }) { mut ui =>
    ui.status_badge("Paid", "success", "solid")
    ui.status_badge("Pending", "warning", "soft")
    ui.status_badge("Failed", "error", "outline")
    ui.status_badge("Online", "success", "dot")
    ui.status_badge("Draft", "neutral", "soft")
}
```

## Signature

```blood
pub fn Ui.status_badge(mut u: Ui, text: str, kind: str, variant: str)
```

| Argument | Values |
|---|---|
| `kind` | `"info"` (blue), `"success"` (green), `"warning"` (orange), `"error"` (red), `"neutral"` (grey) |
| `variant` | `"solid"` filled, `"soft"` tinted fill with coloured text, `"outline"` a coloured border, `"dot"` a coloured dot before plain text |

## Events

None. For a badge you press, use a [chip](c-chip.html).

## In Bloodwork

Also on Bloodwork's Tool Palette: **StatusBadge** on the Feedback page ([Bloodwork › Feedback › StatusBadge](../bloodwork/palette-feedback.html#statusbadge)). Its properties, events and form fields are there.

## Limits

- The kind colours are fixed; they do not follow the theme's accent.
