# Toggle group

Several choices side by side that can all be on, like bold, italic and underline.

<figure class="shot"><img src="assets/shots/c-toggle-group.webp" width="400" height="70" alt="Toggle group" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.toggle_group("style", "Bold\nItalic\nUnderline", s.on)          // s.on: ",0,2,"
```

```blood
if e.chosen("style") { s.on = cell.tree_toggle(s.on, e.index.to_u64()) }
```

## Signature

```blood
pub fn Ui.toggle_group(mut u: Ui, key: str, items: str, selected: str)
```

| Argument | Meaning |
|---|---|
| `items` | one per line |
| `selected` | the items that are on, between commas: `",0,2,"`; `""` for none |

Items share the width equally, 34 points tall. On items are `Theme.accent` with semibold text.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the item pressed in `e.index` |

Flip it with [`cell.tree_toggle`](api-helpers-text.html), and test it with `cell.is_expanded(s.on, i)`.

## In Bloodwork

Also on Bloodwork's Tool Palette: **ToggleGroup** on the Inputs page ([Bloodwork › Inputs › ToggleGroup](../bloodwork/palette-inputs.html#togglegroup)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Parts

Item i is the pressable `view` at id + 10 + i × 10, its text at + 1.

See also: [Segmented](c-segmented.html) for one choice of a few.
