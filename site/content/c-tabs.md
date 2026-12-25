# Tabs

A row of titles; the chosen one is in the text colour with an accent line under it.

<figure class="shot"><img src="assets/shots/c-tabs.webp" width="400" height="154" alt="Tabs" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.tabs("tab", "General\nAdvanced", s.tab)
if s.tab == 0 { general(s, mut ui) } else { advanced(s, mut ui) }
```

```blood
if e.chosen("tab") { s.tab = e.index }
```

## Signature

```blood
pub fn Ui.tabs(mut u: Ui, key: str, items: str, selected: i64)
```

Tabs are 38 points tall with a 1-point line (`Theme.raised`) under the row. Each tab is as wide as its title plus
14 points each side.

## Events

| Event | Details |
|---|---|
| `e.chosen(key)` | the tab's index in `e.index` |

Tabs only show which page is chosen. What shows under them is your view's job.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Tabs** on the Lists page ([Bloodwork › Lists › Tabs](../bloodwork/palette-lists.html#tabs)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Tabs } from "nsh/base";

<Tabs items={["General", "Advanced"]} value={tab()} onChange={({ value }) => setTab(value)} />
```

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Parts

Tab i is the pressable `view` at id + 10 + i × 10; its title at + 1; the accent line at + 3 (on the chosen one).

See also: [Screens and navigation](g-screens.html), [Segmented](c-segmented.html).
