# Compatibility

Status: Bloodcell is **0.1, before its first release**: APIs may still change. This page says what is stable in
practice and how changes are made.

## What is already stable

- **Screen operations** ([the spec](operations.html)): the line format between apps and the core. New operations
  and props are added; existing ones keep their meaning. Hosts ignore what they do not know.
- **Style keys**: React Native's names, and their meaning. Unknown keys are kept and ignored, never an error.
- **`cell.Ui` calls**: new arguments arrive as new calls (`check3`, `resizable_rows`) rather than changing old ones.
- **Form files** (`.form`): the designer reads older files.

## What may change before 1.0

- Argument lists of `cell.Ui` calls (some take lists as `\n`-separated strings; typed lists may replace them).
- The Blood version Bloodcell needs (it follows Blood's releases: today 0.0.22).
- The TSX runtime's module names, which follow the runtime it is compatible with.

## How changes are made

A change that breaks an app is listed in the commit message and on the [Roadmap](roadmap.html) page, and the
Gallery and examples are updated in the same commit. The Gallery and `examples/docsnippets` (the code on these
pages) are built with every change, so a page cannot drift from the API unnoticed.

## Not yet

- A written compatibility promise per version, and a recorded API to compare releases against.
- Deprecation warnings.
