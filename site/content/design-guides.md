# Design guides

How to make a Bloodcell app look and feel finished. Bloodcell gives every app the same plain, modern base; these
rules keep an app consistent with it.

## Start from the task

Write down the two or three things a user comes to do, and make those the first thing the screen offers. Everything
else goes behind a tab, a menu, a sheet or a settings page.

## Colours come from the theme

Use [`cell.Theme`](api-theme.html) colours, not fixed ones:

| Token | Use |
|---|---|
| `bg` | the window |
| `field` | inputs and list areas |
| `raised` | cards, buttons, menus |
| `fg` / `muted` | text / secondary text |
| `accent` / `on_accent` | the one main action per screen, selection, focus |

One accent per screen. Status colours (success, warning, error) only for status ([Status badge](c-status-badge.html),
[Alert](c-alert.html)). Check the app in `Theme.light()` as well as the dark default.

## Spacing, radius, density

- Spacing in steps of 4 points: 4 inside small controls, 8 between related items, 12–16 inside cards,
  20–24 at the screen's edge.
- Radii: 6–8 for controls, 12 for cards, full for pills and avatars. Keep one radius per kind of thing.
- Controls are 36 points tall on the desktop, rows 32–44; on a phone touch targets are at least 44 points.

## Type

| Role | Size | Weight |
|---|---|---|
| Screen title | 22 (`ui.title`) | bold |
| Section heading | 16–18 | semibold |
| Body | 14 (`ui.label`) | regular |
| Secondary | 12 (`ui.caption`) | regular, `muted` |
| Numbers that line up | 14 | `font-mono` |

## Layout patterns

| Screen | Pattern |
|---|---|
| Desktop app with sections | [`sidebar_layout`](c-sidebar-layout.html): sidebar + content; it turns into a drawer under 600 points |
| Phone drill-down | [`nav_stack`](c-nav-stack.html) with lists that push pages |
| Settings | [`list_view`](c-list-view.html) sections, switches on the right, a toast on save |
| Data | [`data_table`](c-data-table.html) with sorting, a [`toolbar`](c-toolbar.html) above it |
| Editor | [`dock`](c-dock.html) or [`resizable`](c-resizable.html) panes |

Choose one shell per app and keep it on every screen. Test at phone width (390) and desktop width (1100).

## States

Every view that loads or can be empty needs three states: loading ([Skeleton](c-skeleton.html) or
[Spinner](c-spinner.html)), empty ([Empty state](c-empty-state.html) with the action that fills it), and error
(an [Alert](c-alert.html) with what to do).

## Words

- Buttons say what they do: "Save note", not "OK". In a confirmation the main button repeats the action ("Delete").
- Sentence case everywhere. No exclamation marks in messages.
- Say what happened and what to do: "Could not reach the server. Check the connection and try again."

## Motion

Keep it small: Bloodcell has no transitions yet ([Animation](animation.html)), so things appear and disappear.
Use a [Toast](c-toast.html) to confirm an action rather than animating it.

## Checklist before shipping

- Works at 390 and 1100 points wide; nothing cut off; long text wraps or scrolls.
- Light and dark theme both readable.
- Every screen has one clear main action.
- Loading, empty and error states exist.
- Keyboard: shortcuts for the main actions on the desktop (`ui.shortcut`), Escape closes overlays.
