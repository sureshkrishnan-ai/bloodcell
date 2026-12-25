# Compiled TSX calls

What compiled TSX calls (the module `nsh:rt`). You do not write these by hand; they explain what a bundle does.

| Call | Does |
|---|---|
| `element(tag)` | a new element (`"view"`, `"text"`, `"input"`, `"scroll"`, `"image"`, `"overlay"`, …) |
| `text(value)` | a new text node |
| `append(parent, child)` | a static child at the end |
| `insert(parent, value, marker)` | children that follow `value` when it is a function; a hidden `#slot` keeps their place |
| `prop(node, name, value)` | a static prop (`ref` calls the function with the element's ref) |
| `bindProp(node, name, get)` | a prop that follows `get()` |
| `spread(node, props)` | every prop of an object, getters followed |
| `component(Comp, props)` | renders a component once |
| `cond(when, then, otherwise)` | one branch per change of truthiness |
| `each(list, render, key)` | one row per key, kept while the key stays; `key` is a function, `"index"`, or absent (the item) |
| `list(opts)` | `each` over `items` or `data` with `render` or `renderItem` (all rows are built) |
| `merge(...sources)` | props objects merged, getters kept |
| `ref(target, node)` | calls a function ref |
| `setup(…)` | reads the app's info for `appInfo()` |
| `font(uri, family)` | returns `family` (fonts are not loaded) |
| `i18n()` | does nothing |

## Refs

A ref has `focus()`, `blur()`, `select()`, `setSelection(start, end)`, `selection`, `clear()`, `measure()` and
`bounds`. The GPU host does not act on focus, blur or selection requests yet, and nothing fills in `bounds`, so
`measure()` gives a zero box. Use `onLayout` for an element's box.
