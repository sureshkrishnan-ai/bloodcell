# Code editor

A text editor for code: monospace, line numbers in a gutter, and syntax colours for Blood (keywords, types,
strings, comments, numbers).

See it live in the [Gallery](gallery.html) (Editor).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.code_editor("code", s.code, "blood", 320.0)
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("code") { s.code = e.text.clone() }
}
```

## Signature

```blood
pub fn Ui.code_editor(mut u: Ui, key: str, value: str, lang: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `lang` | `"blood"` colours; `"plain"` or `""` none |
| `height` | points tall; `-1`: the room left |

Colours follow the theme (a dark and a light palette).

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | every edit: the whole text in `e.text` |

## On each host

Linux and the web: Blood's own text area with coloured runs. Android: a `CodeView` (an `EditText` with a gutter
and coloured spans).

## In Bloodwork

Also on Bloodwork's Tool Palette: **SynEdit** on the Inputs page ([Bloodwork › Inputs › SynEdit](../bloodwork/palette-inputs.html#synedit)). Its properties, events and form fields are there.

## Limits

- One language (Blood); others show plain.
- No completion, no find and replace, no folding, no undo history of its own beyond the host field's.
- The whole text comes back on each edit: fine for files of a few thousand lines.
