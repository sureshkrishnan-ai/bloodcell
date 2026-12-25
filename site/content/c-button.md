# Button

A push button. `button` is the plain one; `primary` is the main button of a screen, filled with the accent
colour.

<figure class="shot"><img src="assets/shots/c-button.webp" width="185" height="72" alt="Button" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.row(cell.Layout { gap: 8.0 }) { mut ui =>
    ui.button("cancel", "Cancel")
    ui.primary("save", "Save")
}
```

```blood
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("save") { s.saved = true }
}
```

## Signature

```blood
pub fn Ui.button(mut u: Ui, key: str, caption: str)
pub fn Ui.primary(mut u: Ui, key: str, caption: str)
```

| Argument | Meaning |
|---|---|
| `key` | your name for it; comes back in `e.pressed(key)` |
| `caption` | the text on it |

Both are 36 points tall with 16 points of padding left and right and a radius of 8. `button` uses
`Theme.raised` and `Theme.fg`; `primary` uses `Theme.accent` and `Theme.on_accent` with semibold text.

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | the button is clicked or tapped |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Button** on the Basic page ([Bloodwork › Basic › Button](../bloodwork/palette-basic.html#button)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Button } from "nsh/base";

<Button title="Save" variant="primary" onPress={save} />
```

Props: `title` or children, `onPress`, `disabled`, `variant` (`"primary"`), `style`.

## On each host

| Linux | Android |
|---|---|
| a rounded box drawn on the GPU; a click sends a press | a layout with a `GradientDrawable` background and a click listener; the caption is a `TextView` |

## Parts

`FormOps.button`: the pressable `view` at the id, its caption `text` at id + 1. A press anywhere on it reports the id.

## Limits

- No disabled state in `cell.Ui`. Leave the button out, or ignore its press.
- No hover or pressed colour in `cell.Ui` (TSX can set `hoverStyle` and `activeStyle`).
- No icon inside the button. Put an [icon](c-icon.html) and a button in a [row](c-col-row.html).

See also: [Toggle button](c-toggle.html), [Link](c-link.html).
