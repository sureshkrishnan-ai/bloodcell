# Icon

A built-in vector icon, drawn in the text colour.

<figure class="shot"><img src="assets/shots/c-icon.webp" width="181" height="86" alt="Icon" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.row(cell.Layout { gap: 6.0, align: "center" }) { mut ui =>
    ui.icon("cell:star", 16.0)
    ui.label("Favourites")
}
```

## Signature

```blood
pub fn Ui.icon(mut u: Ui, src: str, size: f32)
```

| Argument | Meaning |
|---|---|
| `src` | `cell:` and a name from the [icon list](api-icons.html) |
| `size` | width and height in points |

The icon is tinted with `Theme.fg`. No key, no events.

## Names

`chevron-up`, `chevron-down`, `chevron-left`, `chevron-right`, `check`, `close`, `search`, `plus`, `minus`,
`star`, `calendar`, `clock`, `menu`, `more`, `info`, `alert`, `user`, `folder`, `file`.

## In Bloodwork

There is no Icon control. Components that need icons (select, search, menu, alert, tree) draw their own.

## In TSX

```tsx
<Image src="cell:star" style={{ width: 16, height: 16, tintColor: "#f2f2f2" }} />
```

TSX apps can also name an SVG file from their assets (`asset:/icons/clock.svg`).

## On each host

| Linux | Android |
|---|---|
| the path read once with Blood's `svg` package and stroked on a GPU canvas, sharp at any size | `IconView`: the same 24 × 24 paths stroked with an Android `Paint` |

## Parts

`FormOps.icon` makes one `image` element with `src` and `tintColor`.

## Limits

- Icons are outlines only (stroked, 2-unit lines in a 24 × 24 box). No filled icons.
- A Blood app (`cell.run`) draws only the built-in names. SVG files are loaded only for TSX apps.
- Android draws only the built-in names.
