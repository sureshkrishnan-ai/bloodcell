# Select

A drop-down list. It shows the chosen item; pressed, its items open under it.

<figure class="shot"><img src="assets/shots/c-select.webp" width="400" height="72" alt="Select" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). Closed; pressing it opens the list.</figcaption></figure>

```blood
ui.select("fruit", "Apple\nBanana\nCherry", s.fruit)
```

```blood
if e.chosen("fruit") { s.fruit = e.index }
```

## Signature

```blood
pub fn Ui.select(mut u: Ui, key: str, items: str, selected: i64)
```

| Argument | Meaning |
|---|---|
| `items` | one per line |
| `selected` | the index shown; `-1` shows nothing |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | an item was picked; its index in `e.index`. The list closes. |

Opening and closing need no code: the `Ui` remembers which drop-downs are open. A press on the face while it is
open closes it without a choice.

## In Bloodwork

Also on Bloodwork's Tool Palette: **ComboBox** on the Inputs page ([Bloodwork › Inputs › ComboBox](../bloodwork/palette-inputs.html#combobox)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Select } from "nsh/base";

<Select items={[{ value: "a", title: "Apple" }, { value: "b", title: "Banana" }]}
        value={fruit()} onChange={({ value }) => setFruit(value)} searchable />
```

The TSX `Select` has its own look; `searchable` adds a search field to its list.

## On each host

| Linux | Android |
|---|---|
| a bordered field with a chevron icon; the open list is a rounded box of 32-point rows | the same boxes as Android layouts |

## How the open list sits

| Where | Open list |
|---|---|
| `cell.Ui` (rows and columns) | goes **in the flow** under the face and pushes what follows down |
| Designer form | floats over the form at the face's position |

## Parts

The face at the id (press), the text at id + 1, the chevron at id + 3, the list at id + 5, item i at
id + 10 + i × 10.

## Limits

- In `cell.Ui` the border is `Theme.raised` and the chosen item `Theme.accent`. In a designer form they are a
  fixed grey (`#48484a`) and blue (`#0a84ff`).
- The list does not scroll. With many items, use a [list](c-list.html).
