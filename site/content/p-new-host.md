# Writing a host

A host shows a tree and reports input. Because the core does layout, a host is small.

## What a host does

1. Gets [screen operations](operations.html) and applies them to a [Tree](api-tree.html) (`Tree.apply_ops` or
   `Tree.sync`), or keeps its own copy as the Android Mounter does.
2. Gives the core its text widths: a [Metrics](api-metrics.html) table measured once with its font.
3. Lays out with `Tree.layout(w, h, metrics)` when the tree or the window changed.
4. Shows each element at its frame (window points; scroll children in content space).
5. Reports presses (`$press`) and edits (`$edit`) by element id.

## The minimum

| Must | Can skip at first |
|---|---|
| `view` with fill, radius, border | shadows, hover and pressed fills |
| `text` with colour, size, weight, alignment | nested runs |
| `input` with value, placeholder, edit events | `secure`, `textarea` |
| `$press` on any element | widgets drawn natively |
| `image` with built-in icons | pictures, SVG files |
| `scroll` | horizontal scroll |

Unknown tags can be drawn as boxes; unknown operations must be ignored.

## Two models

| | Like | Gets |
|---|---|---|
| in-process | the Linux GPU host | the Tree and Frames directly; draws every frame |
| remote | the Android Mounter | operations and frames as text each step; keeps a view per id |

## Checks

- Ids are the app's; slots are the tree's. Events must carry ids (`Tree.id_of(slot)`).
- Absolutely placed children draw after the others.
- A text field must keep its caret while its id stays.
- Translucent colours mix over the colour under them.
