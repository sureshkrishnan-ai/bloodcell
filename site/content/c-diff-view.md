# Diff view

Two texts compared line by line: removed lines red with −, added lines green with +, the rest plain.

<figure class="shot"><img src="assets/shots/c-diff-view.webp" width="400" height="154" alt="Diff view" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.diff_view("let a = 1\nlet b = 2", "let a = 1\nlet b = 3", -1.0)
```

## Signature

```blood
pub fn Ui.diff_view(mut u: Ui, old: str, new: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `old`, `new` | the two texts |
| `height` | `-1`: as tall as its lines; a height: a scroll view that tall |

Lines are matched by the longest common sequence of equal lines; a changed line shows as removed then added. No key,
no events.

## In Bloodwork

Also on Bloodwork's Tool Palette: **DiffView** on the Data page ([Bloodwork › Data › DiffView](../bloodwork/palette-data.html#diffview)). Its properties, events and form fields are there.

## On each host

Boxes and text: the same on Linux, Windows, macOS, the web and Android.

## Limits

- At most 120 lines of each text and 247 shown lines.
- No line numbers, no changes marked inside a line, no side-by-side view.
