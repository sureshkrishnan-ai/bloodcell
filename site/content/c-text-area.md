# Text area

Several lines of text.

<figure class="shot"><img src="assets/shots/c-text-area.webp" width="400" height="156" alt="Text area" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.text_area("note", s.note, "Write a note", 120.0)
```

```blood
if e.changed("note") { s.note = e.text.clone() }
```

## Signature

```blood
pub fn Ui.text_area(mut u: Ui, key: str, value: str, placeholder: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `value` | the text, lines joined with `\n` |
| `height` | the box in points |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | the whole text in `e.text`, lines joined with `\n` |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Memo** on the Inputs page ([Bloodwork › Inputs › Memo](../bloodwork/palette-inputs.html#memo)). Its properties, events and form fields are there.

## In TSX

```tsx
import { TextArea } from "nsh";

<TextArea value={note()} onChangeText={setNote} style={{ height: 120 }} />
```

## On each host

**Android:** a multi-line `EditText` (sentence capitals, text from the top, a scroll bar).

**Linux:** one field per line, because Blood's `ui` fields are one line each.

| Key | Does |
|---|---|
| Enter | starts a new line under the caret's line |
| Backspace on an empty line | joins it to the line above |
| Up, Down | move to the line above or below |

A spare empty line waits under the text: Enter on the last line moves the keyboard there, and typing in it adds
the line.

## Limits

- **Linux:** long lines scroll sideways; they do **not** wrap.
- **Linux:** Enter always adds a line **under** the current one. It does not split a line at the caret.
- **Linux:** selection does not cross lines; copy one line at a time.
- **Linux:** the area does not scroll. Lines past its height are cut; make it tall enough.
- The natural height (without a height) is three lines, or one per line of text.
