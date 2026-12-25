# Drawing on Linux

How the GPU host (`src/hosts/gpu/draw.blood`) turns frames into pixels with Blood's `ui` package.

## Each frame

1. A window-filling layer in the window colour (`#303236` dark, `#dcdfe3` light).
2. The root, then every element in tree order, each offset to its frame inside its parent.
3. In each container: children in the flow first, then absolutely placed children (so they draw on top).

Elements are keyed by their slot (`e<slot>`), so Blood `ui` keeps a field's caret and focus while its element
stays.

## Boxes

A `view` becomes a `ui` stack with: fill, hover fill, pressed fill, radius, border width and colour, opacity, and
a shadow (the blur, a 1-point drop, 25 % black). Padding is not drawn: children have their own frames. A view with
`$press` gets a click handler that sends `Press(id)`.

## Text

Plain text is one `ui` text box at its frame. Text with nested `text` runs becomes a row of runs with their bottoms
lined up, each with its own colour, size and weight.

## Fields

| Element | Drawn as |
|---|---|
| `input` | a `ui` field, one line centred in its frame; typing sends `Edit(id, text)` |
| `input` with `secure` | the same field showing dots; the real text is rebuilt from what is typed after them |
| `textarea` | one field per line, Enter, Backspace, Up and Down wired to move between lines |

## Widgets

Check boxes, radios, switches, sliders and progress bars are drawn by Bloodcell: `tintColor` for the on or filled
part, `backgroundColor` for the track, `color` for the knob or tick. `disabled` fades them to 45 % and ignores
presses. A slider reports its value as text while it is dragged.

## Icons and pictures

| | How |
|---|---|
| built-in and SVG icons | path commands stroked on a `ui` canvas at the frame's size, tinted |
| pictures | uploaded once as a window image, drawn at the frame (`contain` keeps the shape, centred) |

## Scroll views and plots

A scroll view is a `ui` scroll area holding its content at the content size. A plot draws its segments on canvases,
250 segments per canvas.

## Colours

Translucent colours are mixed over the colour under them in sRGB, as browsers do (Blood's own blending is in linear
light).
