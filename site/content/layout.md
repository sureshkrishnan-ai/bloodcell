# Layout

Bloodcell lays the whole screen out **once, in the core**, using the rules React Native uses (the ones of Yoga
and Taffy). Every host draws or places the resulting boxes as they are.

## The rules

- A view is a **column**; `flexDirection: "row"` makes it a row.
- `alignItems` defaults to **stretch**: children fill the cross axis unless they have a size.
- `flexShrink` defaults to **0**; `flex: n` means grow `n`, shrink 1, basis 0 — the usual "take the space left".
- `gap` puts space between children; `padding` inside, `margin` outside.
- `position: "absolute"` takes an element out of the flow and places it at `left`/`top`/`right`/`bottom` inside its
  parent; absolutely placed elements are drawn over the others.
- `display: "none"` (or prop `visible: false`) takes no space.
- A `scroll` view's content gets no limit along its axis; its size is the content size.

## Sizes

`width` / `height` in points or `%` of the parent; `minWidth`, `maxWidth`, `minHeight`, `maxHeight` clamp.
Without a size an element takes its natural size: text by its words, a field 160 × 34, a container by its
children.

## Text

Text wraps at word boundaries to the width it gets. Widths come from a table of the font's character advances
(measured once with the host's font), so layout needs no window and gives the same answer every time.

## Example

```blood
ui.row(cell.Layout { gap: 8.0, align: "center" }) { mut ui =>
    ui.button("back", "Back")
    ui.spacer()                  // flex: 1 — pushes what follows to the end
    ui.primary("save", "Save")
}
```

## Grids

`ui.grid(columns, gap) { ... }` puts what its body writes into rows of equal cells ([Grid](c-grid.html)). In TSX, use
rows with `flex: 1` children, or `flexWrap: "wrap"` with fixed widths. There is no CSS grid.

## Absolute positioning

`position: "absolute"` with `left`, `top`, `right`, `bottom` places an element inside its parent's box, outside
the flow (`ui.style("position", "absolute")` or the `absolute left-4 top-4` classes). Later siblings draw on top.

## Measuring

Layout happens in the core, so sizes are known before anything is drawn. TSX elements with `onLayout` receive their
box after each layout pass (Linux). Blood apps read the screen's size as `ui.w` and `ui.h` and lay out for it
([Device and environment](device-and-environment.html)); a Blood app cannot read one element's box.

## Not yet

- Safe areas (notches, rounded corners, the Android status bar): `safeArea()` in TSX returns zeros; Android apps
  are laid out below the status bar by the system.
- Right-to-left layout (`direction: "rtl"`, mirrored rows).
- `aspectRatio`, `flexDirection: "row-reverse"` ordering, `zIndex`.

## More

- Every style key the core reads: [Style keys](api-style.html).
- Recipes for common screens: [Layout recipes](g-layout-recipes.html).
- The engine's API: [Tree.layout and Frames](api-layout-engine.html).

## Tested

The core's tests check these rules frame by frame (`src/core/core_tests.blood`): stacking with gap and stretch,
flex weights, centring, absolute offsets, wrapping, text widths.
