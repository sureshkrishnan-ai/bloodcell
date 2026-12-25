# Accessibility

## Today

| Host | Screen readers | Keyboard |
|---|---|---|
| Android | Android views carry their text: TalkBack reads labels, buttons, check boxes, switches and fields, and their states | hardware keyboards type into fields |
| Web | Blood's web host keeps a layer of hidden buttons and inputs over the canvas for focus and typing; their names are not yet set from Bloodcell's labels | Tab between fields |
| Linux, Windows, macOS (GPU host) | none yet (Blood ui has no screen reader support on Linux) | Tab between fields, shortcuts |

Good practice that already helps:

- Give buttons words, not only icons; an icon-only toolbar button should have a [tooltip](c-hover-card.html).
- Touch targets of at least 44 points on phones; Bloodcell's buttons are 36 tall on the desktop.
- Contrast: the default themes keep text at 4.5:1 or better; check your own colours.
- Do not carry meaning by colour alone: [status badges](c-status-badge.html) have words.

## Not yet

- Labels, hints and roles you set (`accessibilityLabel`, `role`), states and values for custom components.
- Actions for screen readers, grouping and hiding decorative elements.
- Linux (AT-SPI), Windows (UI Automation) and macOS (NSAccessibility) for the GPU host.
- Following the system's text size and reduced-motion settings.
- A checker that lists unlabelled controls.
