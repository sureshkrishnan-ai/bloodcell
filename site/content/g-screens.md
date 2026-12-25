# Screens and navigation

Bloodcell has no navigation stack. A "screen" is a value in your state, and `view` writes the screen it names.

## One value, several screens

```blood
pub struct Shop {
    screen: i64 = 0          // 0 list, 1 details, 2 basket
    picked: i64 = -1
    basket: Vec<str> = Vec.new<str>()
}

impl cell.App for Shop {
    fn view(s: Self, mut ui: cell.Ui) {
        if s.screen == 0 { list_screen(s, mut ui) }
        else if s.screen == 1 { details_screen(s, mut ui) }
        else { basket_screen(s, mut ui) }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.pressed("back") { s.screen = 0 }
        if e.chosen("products") { s.picked = e.index; s.screen = 1 }
        if e.pressed("basket") { s.screen = 2 }
        …
    }
}

fn details_screen(s: Shop, mut ui: cell.Ui) {
    ui.col(cell.Layout { gap: 12.0, pad: 16.0 }) { mut ui =>
        ui.row(cell.Layout { align: "center" }) { mut ui =>
            ui.link("back", "‹ Back")
            ui.spacer()
            ui.badge("${s.basket.len()}")
        }
        ui.title(product_name(s.picked))
    }
}
```

Each screen is a plain function that takes `mut ui: cell.Ui`. Split them across files as the app grows.

A [nav bar](c-nav-bar.html) gives each screen a title, a ‹ Back button (`e.chosen` with `-1`) and actions.

## Tabs

```blood
ui.tabs("tab", "Home\nSearch\nProfile", s.tab)
if s.tab == 0 { home(s, mut ui) } else if s.tab == 1 { search(s, mut ui) } else { profile(s, mut ui) }
```

```blood
if e.chosen("tab") { s.tab = e.index }
```

Fields on a tab keep their values in your state while another tab shows.

## Back

Keep where to go back to:

```blood
fn go(mut s: Shop, to: i64) { s.history.push(s.screen); s.screen = to }
fn back(mut s: Shop) { if s.history.len() > 0 { s.screen = s.history.pop() ?? 0 } }
```

On Android, the system back button closes the app's screen; it is not routed to your app yet.

## Keys across screens

Keys only need to be unique on the screen showing. Two screens can both use `"back"`.

## Forms

A designer project can have several forms; `frmMain.close()` closes one. Switching between forms inside one window
is **later**: today, show and hide groups of controls from handlers, or use one form per window.
