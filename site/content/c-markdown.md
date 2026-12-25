# Markdown

Markdown text shown as headings, lists, quotes, code blocks and paragraphs.

<figure class="shot"><img src="assets/shots/c-markdown.webp" width="213" height="213" alt="Markdown" loading="lazy"><figcaption>From examples/docshots on Linux (the GPU host, at 2x).</figcaption></figure>

```blood
ui.markdown("# Release notes\nNow with **charts**.\n- Line charts\n- Donut charts\n> Written in Blood.", -1.0)
```

## Signature

```blood
pub fn Ui.markdown(mut u: Ui, text: str, height: f32)
```

| Argument | Meaning |
|---|---|
| `text` | the Markdown |
| `height` | `-1`: as tall as the text; a height: a scroll view that tall |

No key, no events.

## What is read

| Markdown | Shown as |
|---|---|
| `# `, `## `, `### ` … | headings: size + 10, + 6, + 2 for the rest, semibold |
| `- ` or `* ` | a bullet line |
| `1. ` | a numbered line |
| `> ` | a quote with a bar beside it, in `Theme.muted` |
| ```` ``` ```` … ```` ``` ```` | a code block on a `Theme.field` box |
| other lines | paragraphs; lines next to each other join with a space |

`**`, `__` and `` ` `` are taken out of the text (`cell.plain`), not drawn as bold or code.

## In Bloodwork

Also on Bloodwork's Tool Palette: **Markdown** on the Data page ([Bloodwork › Data › Markdown](../bloodwork/palette-data.html#markdown)). Its properties, events and form fields are there.

## On each host

Text and boxes: the same on Linux, Windows, macOS, the web and Android.

## Limits

- No bold or italic inside a line, no links, no tables, no pictures, no nested lists.
- Code blocks use the normal font, not a fixed-width one.
- At most 120 blocks.
