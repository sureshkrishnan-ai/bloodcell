# Progress

A bar filled from 0 to 1.

<figure class="shot"><img src="assets/shots/c-progress.webp" width="400" height="65" alt="Progress" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.progress(s.done)            // 0.0 … 1.0
```

## Signature

```blood
pub fn Ui.progress(mut u: Ui, value: f32)
```

Values below 0 count as 0, above 1 as 1. The bar is 6 points tall, `Theme.accent` on a `Theme.raised` track.
No key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **ProgressBar** on the Feedback page ([Bloodwork › Feedback › ProgressBar](../bloodwork/palette-feedback.html#progressbar)). Its properties, events and form fields are there.

## In TSX

```tsx
import { ProgressBar } from "nsh/base";

<ProgressBar value={0.4} color="#dc1f3a" />
```

## On each host

| Linux | Android |
|---|---|
| a rounded track with a rounded fill | a horizontal `ProgressBar` (1000 steps), tinted |

## Limits

- No "unknown length" bar. Use a [spinner](c-spinner.html).
- No animation between values.
