# Combobox

A text field with suggestions: the items that contain what is typed, in a list under it.

<figure class="shot"><img src="assets/shots/c-combobox.webp" width="400" height="156" alt="Combobox" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.combobox("fruit", s.fruit, "Apple\nApricot\nBanana\nCherry", "Fruit")
```

```blood
if e.changed("fruit") { s.fruit = e.text.clone() }
if e.chosen("fruit") { s.fruit = s.fruits[e.index.to_u64()].clone() }     // s.fruits: the same items
```

## Signature

```blood
pub fn Ui.combobox(mut u: Ui, key: str, value: str, items: str, placeholder: str)
```

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | typing; the text in `e.text` |
| `e.chosen(key)` | a suggestion was pressed; its **line in `items`** in `e.index`. The list closes. |

▾ at the end opens and closes the list. The text is yours: on `chosen`, put the item's text into your state.

## In cell.Ui and in the designer

| | `cell.Ui` | Designer form |
|---|---|---|
| list opens | with ▾ only | with ▾, and as you type |
| open list | in the flow under the field | floats over the form |
| a pick | `e.chosen`, you set the text | the field is set to the item's text, then `on_change` |

| Palette | Prefix | Default size | Fields | Events |
|---|---|---|---|---|
| Combobox | `cbo` | 220 × 36 | `frmMain.cbo_x: str`, `_items: str`, `_open: bool` | `on_change` |

Properties: `value`, `items`, `placeholder`.

## On each host

| Linux | Android |
|---|---|
| a Blood `ui` field and a scroll list | an `EditText` and a `ScrollView` |

## Parts

The input at id + 1 (edits), ▾ at + 5, the list at + 7, item i at id + 10 + i × 4.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Combobox** on the Lists page ([Bloodwork › Lists › Combobox](../bloodwork/palette-lists.html#combobox)). Its properties, events and form fields are there.

## Limits

- Up to 8 suggestions show before the list scrolls; at most 247 items.
- The border is a fixed grey (`#48484a`).
- Arrow keys do not move through the suggestions.

See also: [Select](c-select.html) for a fixed list.
