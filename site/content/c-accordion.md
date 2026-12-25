# Accordion

Sections with a title row each; one section is open and shows its text.

<figure class="shot"><img src="assets/shots/c-accordion.webp" width="400" height="199" alt="Accordion" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.accordion("faq", "Shipping\tTwo to four days.\nReturns\tWithin 30 days.", s.open)
```

```blood
if e.chosen("faq") { s.open = if s.open == e.index { -1 } else { e.index } }
```

## Signature

```blood
pub fn Ui.accordion(mut u: Ui, key: str, items: str, open: i64)
```

| Argument | Meaning |
|---|---|
| `items` | one section per line: `"Title\tText"` |
| `open` | the open section, `-1` for none |

Title rows are 44 points tall, semibold, with a chevron (down when closed, up when open). Sections are separated by
1-point lines.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a title was pressed; its index in `e.index` |

The accordion does not open itself. Open the section pressed, or close it when it is the open one, as above.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Accordion** on the Lists page ([Bloodwork › Lists › Accordion](../bloodwork/palette-lists.html#accordion)). Its properties, events and form fields are there.

## On each host

Boxes, text and icons: the same on Linux, Windows, macOS, the web and Android.

## Parts

Section i: title row at id + 10 + i × 10 (press), its text at + 5 (inside + 4), the line above it at + 8.

## Limits

- One open section at a time. For several, use [expanders](c-expander.html).
- The text is plain text; no components inside. For components, use [expanders](c-expander.html).
- At most 98 sections.
