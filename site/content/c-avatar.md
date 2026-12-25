# Avatar

Someone's initials in a circle.

<figure class="shot"><img src="assets/shots/c-avatar.webp" width="180" height="92" alt="Avatar" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.avatar("Ada Lovelace", 40.0)     // shows "AL"
```

## Signature

```blood
pub fn Ui.avatar(mut u: Ui, name: str, size: f32)
```

| Argument | Meaning |
|---|---|
| `name` | the first letter of each of the first two words, upper-cased ([initials](api-helpers-text.html)) |
| `size` | the circle's width and height in points; the letters are 0.4 × size, semibold |

Colours: `accent` fill, `on_accent` letters. No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Avatar** on the Basic page ([Bloodwork › Basic › Avatar](../bloodwork/palette-basic.html#avatar)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| a round box with centred text | a layout with a round `GradientDrawable` and a `TextView` |

## Limits

- No picture avatars. Use a [picture](c-picture.html) with a radius in a form (radius shows on Android only).
- Initials use ASCII upper-casing: a name starting with a non-ASCII letter keeps it as it is.
