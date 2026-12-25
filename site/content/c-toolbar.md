# Toolbar

A bar of tool buttons: icons, icons with labels, or text, with separators.

<figure class="shot"><img src="assets/shots/c-toolbar.webp" width="400" height="76" alt="Toolbar" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.toolbar("tools", "cell:plus:New\ncell:folder\ncell:file\n|\ncell:search:Find")
```

```blood
if e.chosen("tools") {
    if e.index == 0 { new_file(mut s) }
    if e.index == 4 { s.finding = true }       // the separator is line 3
}
```

## Signature

```blood
pub fn Ui.toolbar(mut u: Ui, key: str, items: str)
```

| Item | Shows |
|---|---|
| `cell:folder` | the [icon](api-icons.html) |
| `cell:plus:New` | the icon and the label |
| `Save` | a text button |
| `\|` alone | a thin separator |

The bar is 40 points tall, `Theme.field` with radius 10.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the button's **line** in `items` in `e.index`, separators counted |

## In Bloodwork

Also on Bloodwork's Tool Palette: **Toolbar** on the Lists page ([Bloodwork › Lists › Toolbar](../bloodwork/palette-lists.html#toolbar)). Its properties, events and form fields are there.

## On each host

Boxes, text and icons: the same on Linux, Windows, macOS, the web and Android.

## Parts

Line i is the pressable `view` at id + 10 + i × 10 (a separator is a plain line there), its icon at + 3, its
label at + 1.

## Limits

- No toggled (pressed-in) state, no disabled buttons, no tooltips.
- Buttons do not move into an overflow menu when the bar is too narrow.
