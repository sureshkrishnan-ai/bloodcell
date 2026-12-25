# Nav bar

A title bar: ‹ Back at the start, the title in the middle, action buttons at the end.

<figure class="shot"><img src="assets/shots/c-nav-bar.webp" width="400" height="67" alt="Nav bar" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.nav_bar("nav", "Orders", "Back", "cell:search\ncell:more")
```

```blood
if e.chosen("nav") {
    if e.index == -1 { s.screen = 0 }          // back
    if e.index == 0 { s.searching = true }
}
```

## Signature

```blood
pub fn Ui.nav_bar(mut u: Ui, key: str, title: str, back: str, actions: str)
```

| Argument | Meaning |
|---|---|
| `title` | centred, semibold |
| `back` | the back button's text after a ‹; `""` for no back button |
| `actions` | one per line: `cell:icon` or text, in `Theme.accent` |

The bar is 48 points tall in `Theme.bg` with a 1-point line under it. The two sides take equal room, so the title
stays centred.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | `e.index` is `-1` for back, else the action's line |

## In Bloodwork

Also on Bloodwork's Tool Palette: **NavBar** on the Lists page ([Bloodwork › Lists › NavBar](../bloodwork/palette-lists.html#navbar)). Its properties, events and form fields are there.

## On each host

Boxes, text and icons: the same on Linux, Windows, macOS, the web and Android.

## Parts

Back at id + 1, the title at id + 6, action i at id + 10 + i × 10.

## Limits

- On Android the system back button is not routed to it.
- A long title is not shortened.

See also: [Screens and navigation](g-screens.html).
