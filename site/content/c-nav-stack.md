# Nav stack

The bar of a stack of pages: the current page's title and, past the first page, ‹ with the title of the page
before it. You keep the stack's depth in your state and write the page that matches it.

See it live in the [Gallery](gallery.html) (NavStack, and the Gallery itself at phone width).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.nav_stack("nav", "Settings\n${s.item}", s.depth)
    ui.col(cell.Layout { gap: 8.0, pad: 16.0 }) { mut ui =>
        if s.depth == 0 {
            ui.list_view("pages", "cell:user\tAccount\t\t\ncell:info\tNotifications\t\t", -1, -1.0)
        } else {
            ui.label("The ${s.item} page")
        }
    }
}
fn on(mut s: Self, e: cell.Event) {
    if e.chosen("pages") { s.item = if e.index == 0 { "Account" } else { "Notifications" }; s.depth = 1 }
    if e.chosen("nav") { s.depth = e.index }
}
```

## Signature

```blood
pub fn Ui.nav_stack(mut u: Ui, key: str, pages: str, depth: i64)
```

| Argument | Meaning |
|---|---|
| `pages` | the titles of the pages on the stack, one a line, the first page first |
| `depth` | the page shown (from 0); out-of-range values are clamped |

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | ‹ was pressed: the depth to go back to in `e.index` |

## Pages from a new start

A pushed page often has other components than the page under it. Ids count from the top of the screen, so a new
page would take over the old page's ids; when that confuses a scroll position or a field, start the page on
fresh ids (the Gallery's `fresh_ids` moves `ui.next` on by a few blocks). See [Screens and navigation](g-screens.html).

## Limits

- No slide animation between pages; the page changes at once.
- The Android back button closes the screen rather than going back one page (see [Navigation](navigation.html)).
- No large-title style and no actions on the right (use a [nav bar](c-nav-bar.html) for actions).
