# Ids and parts

Every element on a screen has a number. Events come back from the host as these numbers; Bloodcell turns them
into your keys.

## Blocks of 1000

| Id | Is |
|---|---|
| 1 | the root (the form, or the `cell.Ui` screen) |
| 2000, 3000, … | component k's own element: k × 1000 |
| k × 1000 + 1 … + 999 | the component's parts |

`cell.Ui` gives each component (rows, columns, labels and spacers too) the next block, from 2000, in the order your
view writes them. The designer numbers its controls from 2000 in the form's order.

## Parts

A component made of several elements numbers them inside its block. A press on a part reports that part's id:

```
id 7020  →  block 7000 (a segmented control)  →  part 20  →  item (20 − 10) / 10 = 1
```

| Part | Typical meaning |
|---|---|
| 0 | the component itself |
| 1 … 9 | fixed parts (a field, −, +, ×, ‹, ›) |
| 10 + i × step | item i of a list (step 4, 10 or 20) |
| 100 + d × 4 | day d of a calendar |
| 900 | a date picker's field |

The full table: [Part ids](api-formops-parts.html).

## From id to event

```blood
let block = id / 1000 * 1000     // the component
let part = id % 1000             // which part of it
```

`Ui.event_of_press` looks the block up in the keys and kinds it recorded while `view` ran, then reads the part. A
designer form's generated `press` does the same with `if k == 7000 && part >= 10 { … }`.

## What follows

- Ids depend on order. A component that appears or goes shifts the ids after it; the diff then sees many changes.
  Keep conditional parts near the end of a view when you can.
- Items per component are limited by the block: 247 list rows, 48 table rows, 98 pages.
