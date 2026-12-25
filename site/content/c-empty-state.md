# Empty state

What a screen shows when it has nothing yet: an icon, a title, a line of text and a button.

<figure class="shot"><img src="assets/shots/c-empty-state.webp" width="187" height="174" alt="Empty state" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
if s.files.len() == 0 {
    ui.empty_state("add", "cell:folder", "No files yet", "Files you add show here.", "Add a file")
}
```

```blood
if e.pressed("add") { s.adding = true }
```

## Signature

```blood
pub fn Ui.empty_state(mut u: Ui, key: str, icon: str, title: str, text: str, button: str)
```

| Argument | Meaning |
|---|---|
| `icon` | a [built-in icon](api-icons.html), 40 points, `Theme.muted`; `""` gives `cell:folder` |
| `button` | the button's text in `Theme.accent`; `""` for no button |

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | the button was pressed |

## In Bloodwork

Also on Bloodwork's Tool Palette: **EmptyState** on the Feedback page ([Bloodwork › Feedback › EmptyState](../bloodwork/palette-feedback.html#emptystate)). Its properties, events and form fields are there.

## On each host

Boxes, text and an icon: the same on Linux, Windows, macOS, the web and Android.

## Parts

Icon at id + 1, title at + 2, text at + 4, button at + 7.
