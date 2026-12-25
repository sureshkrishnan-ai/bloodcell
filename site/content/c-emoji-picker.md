# Emoji picker

Category tabs, a search field and a grid of emoji. What you pick goes wherever your `on` puts it.

See it live in the [Gallery](gallery.html) (EmojiPicker).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.label(if s.message == "" { "Pick an emoji" } else { s.message })
    ui.emoji_picker("emoji", s.cat, s.query, 280.0)
}
fn on(mut s: Self, e: cell.Event) {
    if e.chosen("emoji") { s.cat = e.index; s.query = "" }
    if e.searched("emoji") { s.query = e.text.clone() }
    if e.changed("emoji") { s.message.push(e.text) }
}
```

## Signature

```blood
pub fn Ui.emoji_picker(mut u: Ui, key: str, category: i64, query: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `category` | the tab shown (from 0) |
| `query` | the search text; when not empty the grid shows matches from every category |
| `height` | points tall; the grid scrolls |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | a category tab: its index in `e.index` |
| `e.searched(key)` | typing in the search field: the query in `e.text` |
| `e.changed(key)` | an emoji: the emoji itself in `e.text`, its number in `e.index` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **EmojiPicker** on the Inputs page ([Bloodwork › Inputs › EmojiPicker](../bloodwork/palette-inputs.html#emojipicker)). Its properties, events and form fields are there.

## Limits

- About 270 built-in emoji in seven categories (Smileys, People, Nature, Food, Travel, Objects, Symbols), searched by
  English names; no skin tones, no recently used row.
- Emoji are drawn with the host's font: on Linux colour emoji need a colour emoji font installed.
