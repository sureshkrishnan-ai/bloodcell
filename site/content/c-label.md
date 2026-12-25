# Label, caption, title

Text on the screen. Three sizes: `label` for body text, `caption` for grey secondary text, `title` for a large
heading or a value to read at a glance.

<figure class="shot"><img src="assets/shots/c-label.webp" width="160" height="112" alt="Label, caption, title" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.title("${s.count}")
ui.label("Items in your basket")
ui.caption("Prices include tax")
```

## Signature

```blood
pub fn Ui.label(mut u: Ui, text: str)
pub fn Ui.caption(mut u: Ui, text: str)
pub fn Ui.title(mut u: Ui, text: str)
```

| Call | Size | Colour | Weight |
|---|---|---|---|
| `label` | 14 | `Theme.fg` | regular |
| `caption` | 12 | `Theme.muted` | regular |
| `title` | 22 | `Theme.fg` | semibold |

Labels take no key and send no events.

## Text rules

- Text wraps at word boundaries to the width it gets.
- `\n` in the text starts a new line.
- Width comes from the font table in [Metrics](api-metrics.html), so layout is the same every run.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Label** on the Basic page ([Bloodwork › Basic › Label](../bloodwork/palette-basic.html#label)). Its properties, events and form fields are there.

## In TSX

```tsx
<Text style={{ fontSize: 22, fontWeight: "600" }}>{count()}</Text>
```

## On each host

| Linux | Android |
|---|---|
| a text box at the frame the core computed | a `TextView`; nested runs as styled spans |

## Parts

`FormOps.label` makes a `view` at the control's id with a `text` element at id + 1 and its `#text` at id + 2.

## Limits

- **Android** shows as many lines as the core's box holds, so text wraps as the core laid it out with the phone's
  font widths. Rarely a word falls on a different line than the core measured; the box keeps its size.
- No line height, letter spacing, underline or truncation. See [Text styles](api-style-text.html).

See also: [Text styles](api-style-text.html), [Link](c-link.html).
