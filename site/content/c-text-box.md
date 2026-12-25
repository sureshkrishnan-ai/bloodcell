# Text box

A one-line text field.

<figure class="shot"><img src="assets/shots/c-text-box.webp" width="400" height="120" alt="Text box" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.text_box("name", s.name, "Your name")
```

```blood
if e.changed("name") { s.name = e.text.clone() }
```

## Signature

```blood
pub fn Ui.text_box(mut u: Ui, key: str, value: str, placeholder: str)
```

| Argument | Meaning |
|---|---|
| `value` | the text it shows: keep it in your state |
| `placeholder` | the grey hint while it is empty |

36 points tall, `Theme.field` fill, radius 8, 10 points of padding left and right.

## Events

| Event | When | Details |
|---|---|---|
| `e.changed(key)` | the text changes (each key typed) | the whole new text in `e.text` |

The field is controlled: what it shows is the `value` you pass. If `on` does not store `e.text`, the next screen
puts the old text back.

## In Bloodwork

Also on Bloodwork's Tool Palette: **TextBox** on the Inputs page ([Bloodwork › Inputs › TextBox](../bloodwork/palette-inputs.html#textbox)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Input } from "nsh/base";

<Input value={name()} placeholder="Your name" onChangeText={setName} />
```

`onChangeText(text)` and `onChange({ value, text })` both work.

## On each host

| Linux | Android |
|---|---|
| a Blood `ui` field with the caret, selection and clipboard keys it supports | an `EditText`, single line; it keeps its focus and cursor while you type |

## Parts

`FormOps.input`: a `view` at the id (the fill), the `input` element at id + 1. Edits report id + 1.

## Limits

- No keyboard type (number, email), max length, or submit event.
- No focus or blur events, and no way to focus a field from code in `cell.Ui`.

See also: [Password](c-password.html), [Search](c-search.html), [Text area](c-text-area.html).
