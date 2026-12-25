# Expander

A section with a title row that opens and closes it. Its body shows while open.

<figure class="shot"><img src="assets/shots/c-expander.webp" width="400" height="228" alt="Expander" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.expander("more", "More options", s.more_open) { mut ui =>
    ui.switch("beta", "Beta features", s.beta)
    ui.switch("logs", "Keep logs", s.logs)
}
```

```blood
if e.pressed("more") { s.more_open = !s.more_open }
```

## Signature

```blood
pub fn Ui.expander(mut u: Ui, key: str, title: str, open: bool, body: |mut Ui| -> ())
```

The title row is 40 points tall, `Theme.raised`, radius 8, with a chevron (right when closed, down when open)
and the title in semibold. The body is a column (gap 8, pad 8) under it.

## Events

| Event | When |
|---|---|
| `e.pressed(key)` | the title row is pressed. Flip your bool. |

## In Bloodwork

There is no Expander control.

## On each host

Boxes, text and an icon: the same on Linux, Windows, macOS, the web and Android.

## Limits

- The body is not drawn while closed, so the ids of everything after it change when it opens. A text field after
  an expander can lose the keyboard focus when the expander opens or closes.
