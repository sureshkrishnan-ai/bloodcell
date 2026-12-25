# Terminal (TUI)

Status: **Blood supports terminals through batatui; the Bloodcell terminal host and TUI forms are being built now.** The terminal host draws Bloodcell's retained tree in a terminal, so the same Blood app runs
in a window, on a phone and over SSH. The terminal host is built on **batatui** (MIT), a Blood port of the
Ratatui library.

Every terminal control, with pictures: [Terminal controls](tui-controls.html).


<div class="shots2">
<figure class="shot"><img src="assets/shots/platforms/tui-sysmon.webp" width="1000" height="600" alt="A system monitor form (tui-sysmon), cell for cell as the terminal shows it (drawn by Bloodwork's designer from the form)." loading="lazy"><figcaption>A system monitor form (<code>tui-sysmon</code>), cell for cell as the terminal shows it (drawn by Bloodwork's designer from the form).</figcaption></figure>
<figure class="shot"><img src="assets/shots/platforms/tui-gallery.webp" width="1000" height="600" alt="The terminal gallery's Charts page." loading="lazy"><figcaption>The terminal gallery's Charts page.</figcaption></figure>
<figure class="shot"><img src="assets/shots/platforms/tui-installer.webp" width="900" height="560" alt="An installer on wizard-style tabs." loading="lazy"><figcaption>An installer on wizard-style tabs.</figcaption></figure>
</div>

## How it works

The core does not change: the app writes the same operations, the tree is the same. The terminal host

1. lays the tree out with the core's flexbox in **cells** instead of points (one cell = one column, one row; text
   widths from the terminal's character widths, not a font table);
2. draws each element into a batatui `Buffer` with batatui widgets and styles;
3. reads keys and the mouse from batatui's terminal backend and sends presses, edits and choices back as events.

## Elements and batatui widgets

| Bloodcell | batatui |
|---|---|
| `view` with a fill or border (card, panel) | `Block` (borders, title, `Padding`) |
| `text`, labels, markdown | `Paragraph` of `Line`s and `Span`s with `Style` |
| `button`, chip, toggle | a styled `Span` in a `Block`; focus shown by reversed colours |
| `input`, `textarea`, password, search | a `Paragraph` with a cursor, edited by the host |
| `checkbox`, `radio`, `switch` | `[x]`, `(•)`, `[on ]` spans |
| `slider`, `progress`, busy bar | `Gauge`, `LineGauge` |
| `list`, `list_view`, virtual list | `List` with `Selection` |
| `table`, `data_table`, `tree_table` | `Table` with `Row`s and `TableCell`s |
| `tabs`, segmented | `Tabs` |
| `scroll` | a clipped area with a `Scrollbar` and `ScrollbarState` |
| bar, line, scatter charts, sparkline | `BarChart`, `Chart` with `Dataset`s, `Sparkline` |
| `canvas` (Paint) | batatui `Canvas` (`Line`, `Rectangle`, `Circle`, `Points`) in braille cells |
| calendar, date picker | `Monthly` |
| dialog, sheet, popover, menu | a `Clear` over the area, then a `Block` |
| pictures, video, web view | a placeholder with the name or address |

## Input

| Terminal | Event |
|---|---|
| Tab / Shift+Tab | moves focus between pressable elements and fields |
| Enter, Space | press |
| arrows, PgUp/PgDn | move in lists, tables, sliders; scroll |
| typing | edits in the focused field |
| mouse (when the terminal reports it) | press and scroll |
| `ui.shortcut` combos | as on the desktop |

## What will differ

No pictures, shadows, radii or translucent fills; colours mapped to the terminal's palette (true colour where the
terminal has it); sizes rounded to whole cells.

## Credit

Terminal host built on batatui (MIT).
