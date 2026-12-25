# Tag input

Tags shown as chips with ×, and a field for a new one. A comma at the end of the field, or the + button, adds it.

See it live in the [Gallery](gallery.html) (TagInput).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.tag_input("tags", s.tags, s.draft, "Add a tag, end it with a comma")
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("tags") {
        if e.text.ends_with(",") { s.tags = cell.tag_add(s.tags, e.text); s.draft = "" } else { s.draft = e.text.clone() }
    }
    if e.pressed("tags") { s.tags = cell.tag_add(s.tags, s.draft); s.draft = "" }
    if e.chosen("tags") { s.tags = cell.tag_remove(s.tags, e.index.to_u64()) }
}
```

## Signature

```blood
pub fn Ui.tag_input(mut u: Ui, key: str, tags: str, draft: str, placeholder: str)
```

| Argument | Meaning |
|---|---|
| `tags` | one tag a line |
| `draft` | what is in the field (keep it in your state) |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | typing: the field's text in `e.text`; a `,` at its end means "add" |
| `e.pressed(key)` | the + button: add the draft |
| `e.chosen(key)` | a chip's ×: remove tag `e.index` |

## Helpers

| Function | Gives |
|---|---|
| `cell.tag_add(tags, text)` | `tags` with `text` added (commas and spaces at its ends dropped; nothing when empty or already there) |
| `cell.tag_remove(tags, i)` | `tags` without tag `i` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **TagEdit** on the Inputs page ([Bloodwork › Inputs › TagEdit](../bloodwork/palette-inputs.html#tagedit)). Its properties, events and form fields are there.

## Limits

- No suggestions while typing (put a [combobox](c-combobox.html) beside it for that).
- Enter does not add a tag; Backspace in an empty field does not remove the last one.
