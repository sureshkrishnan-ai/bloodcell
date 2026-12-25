# Lists

Bloodcell has several list components; pick by size and look. The guide [Lists of items](g-lists.html) shows how to
build, filter and pick items.

| Component | For | Rows |
|---|---|---|
| [`list`](c-list.html) | a plain list box to pick from | one line each, up to a few hundred |
| [`list_view`](c-list-view.html) | phone-style rows: icon or avatar, title, subtitle, value, section headers | a few hundred |
| [`virtual_list`](c-virtual-list.html) | very long lists; you write each row | 100,000 and more: only visible rows are made |
| [`drag_list`](c-drag-list.html) | rows the user reorders | short lists |
| [`table`](c-table.html), [`data_table`](c-data-table.html) | columns, sorting, check boxes | hundreds |
| [`tree`](c-tree.html), [`tree_table`](c-tree-table.html) | nested rows | hundreds |

## A long list

```blood
ui.virtual_list("rows", 100000u64, 32.0, -1.0) { i, mut ui =>
    ui.label("Row ${i}")
}
```

Every row has the same height. The row function gets the row number and writes into a row box, so a row can hold
any components (buttons in a row send keys you build from `i`).

## In TSX

Map an array: `{items().map((it) => <Row item={it} />)}` (the compiler turns it into the runtime's keyed `each`), or
`list({ items, render, key })` from `nsh:rt`. Every row is made; there is no virtualisation in TSX yet.

## Not yet

- Grids of cells in a virtual list, sticky section headers, inverted (chat) lists.
- Loading more at the end or start (`onLoadMore`), viewability events.
- Scrolling to a row from code; keeping the reading position when rows are added above.
- Rows of different heights in a virtual list.
- Swipe actions on rows.

## In the apps

[Tasks](app-tasks.html) uses `drag_list` for its Arrange view: drag a task into a new order or onto a Done target, with Alt ↑ / Alt ↓ as the keyboard way.
