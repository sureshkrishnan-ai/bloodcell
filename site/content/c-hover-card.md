# Hover card and hover tip

A **hover card** shows a card of anything (a person's details behind a mention) while the pointer is over its
trigger. A **hover tip** is the small one-line version for buttons. On a phone a long press opens either, and a
press anywhere closes it.

See it live in the [Gallery](gallery.html) (HoverCard, Tooltip).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.row(cell.Layout { gap: 8.0, pad: 16.0, align: "center" }) { mut ui =>
        ui.label("Reviewed by")
        ui.hover_card("who", { mut ui => ui.link("ada", "@ada") }, { mut ui =>
            ui.row(cell.Layout { gap: 10.0, align: "center" }) { mut ui =>
                ui.avatar("Ada Lovelace", 36.0)
                ui.col(cell.Layout { gap: 2.0 }) { mut ui =>
                    ui.label("Ada Lovelace")
                    ui.caption("Joined in 1843")
                }
            }
        })
        ui.hover_tip("tip", "Moves it to the bin", { mut ui => ui.button("delete", "Delete") })
    }
}
```

## Signatures

```blood
pub fn Ui.hover_card(mut u: Ui, key: str, trigger: |mut Ui| -> (), card: |mut Ui| -> ())
pub fn Ui.hover_tip(mut u: Ui, key: str, text: str, trigger: |mut Ui| -> ())
```

| Argument | Meaning |
|---|---|
| `trigger` | what is always shown (a link, a button, an avatar) |
| `card` | what the card holds; it is 260 points wide, under the trigger, moved left to stay on the screen |
| `text` | the tip's text |

The `Ui` shows and hides them itself; you keep no state. The [Tooltip](c-tooltip.html) page has the older
`FormOps` hint for designer forms.

## Events

`e.hovered(key)` arrives when the pointer comes or goes (`e.text` `"1 X Y W H"` or `"0"`; `"L …"` for a long
press). You need not handle it; the components inside the card send their own events.

## On each host

Linux and the web: the pointer. Android: a long press.

## In Bloodwork

Also on Bloodwork's Tool Palette: **HoverCard** on the Feedback page ([Bloodwork › Feedback › HoverCard](../bloodwork/palette-feedback.html#hovercard)). Its properties, events and form fields are there.

## Limits

- No delay before opening or closing; the card opens as soon as the pointer is over the trigger.
- One fixed card width (260 points) and place (under the trigger).
