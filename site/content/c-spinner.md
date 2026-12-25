# Spinner

A turning ring that says "busy".

<figure class="shot"><img src="assets/shots/c-spinner.webp" width="153" height="58" alt="Spinner" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x). A still frame: the spinner turns.</figcaption></figure>

```blood
if s.loading { ui.spinner() }
```

## Signature

```blood
pub fn Ui.spinner(mut u: Ui)
```

24 × 24 points, in `Theme.accent`. No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Spinner** on the Feedback page ([Bloodwork › Feedback › Spinner](../bloodwork/palette-feedback.html#spinner)). Its properties, events and form fields are there.

## In TSX

```tsx
import { Spinner } from "nsh";    // also exported as ActivityIndicator

<Spinner style={{ tintColor: "#dc1f3a" }} />
```

## On each host

| Linux | Android |
|---|---|
| twelve spokes; the bright one is worked out from the clock each time the window draws | Android's own small indeterminate `ProgressBar` |

## Limits

- A spinner in `cell.Ui` cannot be resized.
