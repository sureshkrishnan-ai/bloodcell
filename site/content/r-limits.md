# Known limits

Everything a page calls a limit, in one place. "Later" items are planned.

## Whole app

| Limit | Where |
|---|---|
| No raw key events or focus events (bound [shortcuts](api-shortcuts-timers.html) only) | Blood apps |
| Shortcuts and ticks (`Ui.shortcut`, `Ui.every`) | Linux only; not on Android yet |
| Theme fixed for the run | Blood apps |
| TSX apps on Android | later |
| Window resizes are not sent after start | TSX, Linux |
| Designer forms keep their size; they do not reflow (Android scales them down to fit) | forms |

## Components

| Component | Limit |
|---|---|
| list, tree | 247 rows; no virtual scrolling |
| table | 8 columns, 48 rows; equal column widths |
| pagination, bar chart | 98 pages, 98 bars |
| rating | 20 stars; no half stars |
| calendar (`cell.Ui`) | fixed 280 wide; English names; Monday first |
| time field (`cell.Ui`) | minutes step by 5 |
| select, menu | lists do not scroll; a press elsewhere does not close them |
| dialog, sheet | no fields inside; they do not slide or close by themselves |
| command palette, combobox | no arrow keys or Enter to pick; 247 items |
| toast | does not hide by itself (hide it on the next event or a tick) |
| popover | not anchored; in `cell.Ui` it sits in the flow |
| markdown | no inline bold, links, tables or pictures; 120 blocks |
| diff view | 120 lines a side; no in-line changes |
| line and donut charts | no axis numbers, no pressing; one palette in `cell.Ui` |
| carousel | no swiping; 60 dots |
| web view, video | Linux shows a placeholder; no events or control from code |
| text area (Linux) | one field per line, no wrapping, no scrolling, Enter adds a line under the current one |
| password (Linux) | editing only at the end |
| tooltip | no `cell.Ui` call; not on hover |

## Hosts

| Limit | Linux | Android |
|---|---|---|
| scroll bar | not drawn | drawn |
| SVG icon files | TSX apps only | no |
| shadows, hover and pressed fills, opacity | yes | no |
| `stretch` pictures | yes | yes |
| back button | n/a | closes the screen |
| web pages, video | placeholder | native |

## Styles not read

`transform`, `zIndex`, `overflow`, `aspectRatio`, `lineHeight`, `letterSpacing`, `fontFamily`, `fontStyle`,
`textDecorationLine` (links draw their own 1-point line), per-side borders, per-corner radii, `alignContent`,
`direction`, `row-reverse` order.

## Fixed colours

Some recipes do not follow the theme: rating stars, alert kinds, the toast, the dims of dialog, sheet and command
palette, the chart palette, and the grey borders of combobox and colour picker. In `cell.Ui` the select, menu and
date picker take their borders and highlight from the theme; in designer forms they keep the fixed ones.
