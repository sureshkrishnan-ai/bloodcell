# Skeleton

Grey bars where content will come, while it loads.

<figure class="shot"><img src="assets/shots/c-skeleton.webp" width="400" height="98" alt="Skeleton" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
if s.loading { ui.skeleton(3) } else { ui.label(s.text) }
```

## Signature

```blood
pub fn Ui.skeleton(mut u: Ui, lines: i64)
```

`lines` bars (1 … 60), 14 points tall, in `Theme.raised`; the last one is 60 % wide when there is more than one. No
key, no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Skeleton** on the Feedback page ([Bloodwork › Feedback › Skeleton](../bloodwork/palette-feedback.html#skeleton)). Its properties, events and form fields are there.

## On each host

Boxes: the same on Linux, Windows, macOS, the web and Android.

## Limits

- No shimmer: the bars do not move.
