# Divider

A thin line between groups.

<figure class="shot"><img src="assets/shots/c-divider.webp" width="400" height="112" alt="Divider" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.title("Settings")
ui.divider()
ui.switch("wifi", "Wi-Fi", s.wifi)
```

## Signature

```blood
pub fn Ui.divider(mut u: Ui)
```

A 1-point line in `Theme.raised`, as wide as its column. In a [row](c-col-row.html) it stretches to the row's
height but has no width; use [split](c-split.html) for a vertical line between panes.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Divider** on the Basic page ([Bloodwork › Basic › Divider](../bloodwork/palette-basic.html#divider)). Its properties, events and form fields are there.

## In TSX

```tsx
<View style={{ height: 1, backgroundColor: "#2c2c2e" }} />
```

## On each host

| Linux | Android |
|---|---|
| a filled box | a view with a coloured background |
