# Rich editor

Notes with formatting: a toolbar of **B**, *I*, heading and list buttons over a Markdown text area, and a
Preview button that shows the text formatted.

See it live in the [Gallery](gallery.html) (RichEditor).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.rich_editor("notes", s.notes, 260.0)
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("notes") { s.notes = e.text.clone() }
}
```

## Signature

```blood
pub fn Ui.rich_editor(mut u: Ui, key: str, value: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `value` | the text, as Markdown |
| `height` | points tall |

The toolbar: B (bold), I (italic), H (heading), • (bullet list), 1. (numbered list), Preview. The `Ui` remembers
whether the preview is shown. The preview uses the [Markdown](c-markdown.html) component.

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | typing or a toolbar button: the Markdown in `e.text` |

`cell.rich_apply(text, what)` is what a toolbar button does (what: 0 bold … 4 numbered list), if you want the
same from a shortcut.

## In Bloodwork

Also on Bloodwork's Tool Palette: **RichEdit** on the Inputs page ([Bloodwork › Inputs › RichEdit](../bloodwork/palette-inputs.html#richedit)). Its properties, events and form fields are there.

## Limits

- The buttons change the **last line**: the editor does not know the selection or the caret.
- You edit Markdown marks, not formatted text (formatting shows only in the preview).
- No links, pictures, tables or colours from the toolbar.
- The preview shows the first 100 lines.
