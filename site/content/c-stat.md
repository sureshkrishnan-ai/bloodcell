# Stat

A number to read at a glance: a caption, the value, and how it changed.

<figure class="shot"><img src="assets/shots/c-stat.webp" width="210" height="137" alt="Stat" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.row(cell.Layout { gap: 10.0 }) { mut ui =>
    ui.stat("Orders", "1,284", "+12%")
    ui.stat("Returns", "37", "−3%")
}
```

## Signature

```blood
pub fn Ui.stat(mut u: Ui, caption: str, value: str, change: str)
```

| Argument | Shown |
|---|---|
| `caption` | 12 points, `Theme.muted` |
| `value` | 26 points, semibold |
| `change` | 12 points: green (`#30d158`) when it starts with `+`, red (`#ff453a`) with `-` or `−`, else muted; `""` for none |

The card is `Theme.raised` with padding 14. No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **StatCard** on the Data page ([Bloodwork › Data › StatCard](../bloodwork/palette-data.html#statcard)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.
