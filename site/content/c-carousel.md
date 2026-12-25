# Carousel

Pictures one at a time, with ‹ › at the sides and dots under them.

<figure class="shot"><img src="assets/shots/c-carousel.webp" width="400" height="236" alt="Carousel" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.carousel("slides", "asset:/one.png\nasset:/two.png\nasset:/three.png", s.slide, 200.0)
```

```blood
if e.chosen("slides") { s.slide = e.index }
```

## Signature

```blood
pub fn Ui.carousel(mut u: Ui, key: str, items: str, index: i64, height: f32)
```

| Argument | Meaning |
|---|---|
| `items` | one picture per line: a file or `asset:/` name |
| `index` | the picture shown |
| `height` | the box; `-1` gives 200 |

The picture fills the box (`cover`). The dot of the picture shown is wider and in `Theme.accent`.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the picture to show in `e.index`: ‹ ›, or a dot |

‹ on the first picture goes to the last, › on the last to the first.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Carousel** on the Media page ([Bloodwork › Media › Carousel](../bloodwork/palette-media.html#carousel)). Its properties, events and form fields are there.

## On each host

| Linux | Android |
|---|---|
| the picture scaled to fill the box and cropped | `ImageView`, `CENTER_CROP` |

Pictures load as in [Picture](c-picture.html).

## Parts

‹ at id + 1, › at id + 3, the picture at + 6, dot i at id + 10 + i × 4.

## Limits

- No swiping and no sliding animation: ‹ › and the dots.
- No auto-play by itself (use [Ui.every](api-shortcuts-timers.html) on Linux to step it).
- At most 60 dots.
