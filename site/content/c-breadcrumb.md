# Breadcrumb

A path of places. The last one is where you are.

<figure class="shot"><img src="assets/shots/c-breadcrumb.webp" width="217" height="45" alt="Breadcrumb" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.breadcrumb("path", "Home\nDocuments\nTax")
```

```blood
if e.chosen("path") { s.depth = e.index }
```

## Signature

```blood
pub fn Ui.breadcrumb(mut u: Ui, key: str, items: str)
```

Places are separated by small chevrons. The last place is in `Theme.fg` and semibold; the others in
`Theme.muted`.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the place's index in `e.index`, from 0 |

The last place also sends its index when pressed.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Breadcrumb** on the Lists page ([Bloodwork › Lists › Breadcrumb](../bloodwork/palette-lists.html#breadcrumb)). Its properties, events and form fields are there.

## On each host

Boxes, text and chevron icons: the same on Linux, Windows, macOS, the web and Android.

## Parts

Place i is the pressable `view` at id + 10 + i × 10, its text at + 1, the chevron after it at + 5.

## Limits

- A long path does not shorten or wrap; it runs off the end.
