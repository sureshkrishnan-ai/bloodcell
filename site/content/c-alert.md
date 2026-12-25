# Alert

A message box in the colour of its kind: an icon, a title, and a line under it.

<figure class="shot"><img src="assets/shots/c-alert.webp" width="400" height="306" alt="Alert" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.alert("success", "Saved", "Your order is on its way.")
ui.alert("error", "No network", "")
```

## Signature

```blood
pub fn Ui.alert(mut u: Ui, kind: str, title: str, message: str)
```

| Kind | Colour | Icon |
|---|---|---|
| `"info"` (and anything unknown) | `#0a84ff` | `cell:info` |
| `"success"` | `#30d158` | `cell:check` |
| `"warning"` | `#ff9f0a` | `cell:alert` |
| `"error"` | `#ff453a` | `cell:alert` |

The box has a 1-point border in the kind's colour and a light fill of it. An empty `message` leaves out the line.
No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Alert** on the Feedback page ([Bloodwork › Feedback › Alert](../bloodwork/palette-feedback.html#alert)). Its properties, events and form fields are there.

## On each host

Boxes, text and an icon: the same on Linux, Windows, macOS, the web and Android.

## Limits

- No close button. Leave it out of the view to hide it.
- Not a dialog: it does not block the screen. For that, see [Dialog](c-dialog.html).
