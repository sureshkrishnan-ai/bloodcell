# Content card and hero

A **content card**: a picture on top, a title and subtitle, a few lines of text and action buttons. A **hero**: a
wide banner with a big title and text over the accent colour or a picture, and one button.

See it live in the [Gallery](gallery.html) (Card/Hero/Grid, and the Photos app).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.hero("hero", "Winter at the lake", "Cabins, trails and hot drinks.", "See cabins", "asset:/night.png")
    ui.grid(2, 10.0) { mut ui =>
        ui.content_card("pine", "Pine cabin", "Sleeps 4", "asset:/picture.png", "By the water.", "Details\nBook")
        ui.content_card("hill", "Hill house", "Sleeps 6", "", "Views over the valley.", "Book")
    }
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("hero") { s.said = "See cabins" }
    if e.chosen("pine") { s.said = if e.index == 1 { "Booked the pine cabin" } else { "Pine cabin details" } }
    if e.chosen("hill") { s.said = "Booked the hill house" }
}
```

## Signatures

```blood
pub fn Ui.content_card(mut u: Ui, key: str, title: str, subtitle: str, media: str, text: str, actions: str)
pub fn Ui.hero(mut u: Ui, key: str, title: str, text: str, button: str, picture: str)
```

| Argument | Meaning |
|---|---|
| `media`, `picture` | a picture (`asset:/…` or a file), `""` none; it is cropped to fill (see [Pictures and assets](g-pictures.html)) |
| `actions` | buttons, one a line; **the last is the main one** (accent colour); `""` none |
| `button` | the hero's button caption, `""` none |

For a card that holds any components, use [card](c-card.html).

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a content card's action: its index in `e.index` |
| `e.pressed(key)` | the hero's button |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Banner** on the Layout page ([Bloodwork › Layout › Banner](../bloodwork/palette-layout.html#banner)). Its properties, events and form fields are there.

## Limits

- The whole card is not pressable, only its buttons.
- The hero's text is white over a darkened picture or accent; there is no light variant.
