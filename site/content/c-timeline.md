# Timeline

Events down a line with a dot for each.

<figure class="shot"><img src="assets/shots/c-timeline.webp" width="157" height="160" alt="Timeline" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.timeline("09:00\tPlaced\n10:30\tPacked\n13:15\tOut for delivery")
```

## Signature

```blood
pub fn Ui.timeline(mut u: Ui, items: str)
```

| Argument | Meaning |
|---|---|
| `items` | one event per line: `"When\tWhat"` |

"When" shows small in `Theme.muted`, "What" under it. Dots are `Theme.accent`, joined by a line in
`Theme.raised`. No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Timeline** on the Data page ([Bloodwork › Data › Timeline](../bloodwork/palette-data.html#timeline)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Limits

- At most 98 events; no pressing them, no icons per event.
