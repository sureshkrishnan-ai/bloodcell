# Navigation

In Bloodcell, where the user is is part of the state: a number or a name in your struct. `view` shows the page it
names; events change it. The guide [Screens and navigation](g-screens.html) has more patterns.

## A stack of pages

[`nav_stack`](c-nav-stack.html) draws the bar of a page stack: the current page's title and, past the first, ‹ with
the page before. You keep the depth.

```blood
pub struct Pages {
    depth: i64 = 0
    item: i64 = 0
}

impl cell.App for Pages {
    fn view(s: Self, mut ui: cell.Ui) {
        ui.shortcut("back", "escape")
        ui.nav_stack("nav", "Settings\nNetwork\nWi-Fi", s.depth)
        ui.col(cell.Layout { gap: 8.0, pad: 16.0 }) { mut ui =>
            if s.depth == 0 { ui.list("open", "Network\nSound\nDisplay", s.item, -1.0) }
            else if s.depth == 1 { ui.button("wifi", "Wi-Fi ›") }
            else { ui.switch("on", "Wi-Fi", true) }
        }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.chosen("nav") { s.depth = e.index }
        if e.pressed("back") && s.depth > 0 { s.depth = s.depth - 1 }
        if e.chosen("open") { s.item = e.index; if e.index == 0 { s.depth = 1 } }
        if e.pressed("wifi") { s.depth = 2 }
    }
}
```

## Other shapes

| Shape | Component |
|---|---|
| Tabs at the top | [`tabs`](c-tabs.html), [`segmented`](c-segmented.html) |
| A sidebar, a drawer on a phone | [`sidebar_layout`](c-sidebar-layout.html) |
| Sidebar on the desktop, pushed pages on a phone | the Gallery: `ui.w >= 700` picks the shape ([Device and environment](device-and-environment.html)) |
| Breadcrumbs | [`breadcrumb`](c-breadcrumb.html) |
| A bar with a title, back and actions | [`nav_bar`](c-nav-bar.html) |
| Dialogs and sheets over the page | [`dialog`](c-dialog.html), [`sheet`](c-sheet.html) |

## Back

- Escape on the desktop: bind it with `ui.shortcut("back", "escape")`.
- The Android back button closes the app's activity; it is not yet sent to the app.

## TSX

The runtime has no navigation stack component yet: keep the route in a signal and render the page it names.

## Not yet

- Page transitions (slides); pages appear at once.
- The Android back button as an event; deep links and URL schemes.
- A `NavStack` for TSX.
