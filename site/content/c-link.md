# Link

Text in the accent colour that acts like a button.

<figure class="shot"><img src="assets/shots/c-link.webp" width="237" height="51" alt="Link" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.link("help", "Learn more")
```

```blood
if e.pressed("help") { s.show_help = !s.show_help }
```

## Signature

```blood
pub fn Ui.link(mut u: Ui, key: str, text: str)
```

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | the link is clicked or tapped |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Link** on the Basic page ([Bloodwork › Basic › Link](../bloodwork/palette-basic.html#link)). Its properties, events and form fields are there.

## In TSX

There is no Link component. Use a `Text` with `onPress`:

```tsx
<Text onPress={openHelp} style={{ color: "#dc1f3a" }}>Learn more</Text>
```

## On each host

| Linux | Android |
|---|---|
| accent-coloured text with a 1-point line under it; a click sends a press | a `TextView` and a line in a clickable layout |

## Parts

`FormOps.link`: the pressable `view` at the id, a column at + 3 holding the `text` (+ 1) and the underline (+ 5).

## Limits

- The underline is a 1-point line under the text in the link's colour (a view, not a font decoration), so it
  looks the same on every host.
- A link does not open web pages by itself. Your `on` decides what it does.
