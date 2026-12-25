# Tree.sync

```blood
pub fn Tree.sync(mut t: Tree, ops: str) -> str
```

Brings the tree to the screen `ops` describe **in full**, and returns only the operations that changed it (empty:
nothing changed). This is what lets a Blood app write its whole screen after every event.

## How it compares

The new screen is applied to a fresh tree, then matched with the current one **by the app's ids**:

1. Elements that are gone, or whose tag changed, are removed (`r`).
2. New elements are created (`c`); changed `#text` gets `t`.
3. Props and the four style groups are compared key by key (`p`/`P`, `y`/`Y`).
4. Where a parent's list of children differs, its children are put again in order (`a`).
5. A changed scheme gives `M`, a changed root `R`; `quit` is copied.

The returned operations are applied to the tree, and are what a remote host needs to stay in step.

## What this means for your view

- Writing the same screen again costs a comparison and no drawing change.
- Ids follow the order components are written in `cell.Ui`. A component that appears or goes shifts the ids of
  everything after it, which turns into more changes (and can move the keyboard focus).

## Example

```blood
let t = cell.Tree {}
let first = t.sync(screen_a)        // everything: c, a, y, p, t …
let again = t.sync(screen_a)        // ""
let next = t.sync(screen_b)         // only what differs
```

See [The retained tree](retained-tree.html).
