# The retained tree

The core keeps the screen on display as a tree of elements. Apps do not edit it piece by piece; they describe the
whole screen, and the core works out the difference.

## Two ways in

| App kind | Sends |
|---|---|
| Blood (`cell.Ui`, forms) | the whole screen after every event; the core diffs it with `Tree.sync` |
| TSX | only what changed (the runtime tracks it with signals); the core applies it with `Tree.apply_ops` |

Both end with the same tree, so the same layout and the same host code.

## What the diff gives

- A screen written again unchanged costs a comparison and nothing else: no layout, no drawing change.
- One changed label gives one `t` operation.
- The layout runs only when the tree's `version` changed or the window changed size.

## Ids are identity

Elements are matched by id. Same id and same tag: the element is kept and only its props and styles are compared.
A different tag under the same id: removed and created again.

On Linux, Blood `ui` widgets are keyed by element slot, so a text field that keeps its id keeps its caret and
focus while you type. On Android the Mounter keeps one view per id, so an `EditText` keeps its cursor.

## Costs to know

- A component that appears early in the view shifts every id after it: many elements change at once.
- The diff compares every element of the screen each time: thousands of elements are fine, tens of thousands
  will be slow. See [Performance](g-performance.html).
