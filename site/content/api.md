# API reference

Everything Bloodcell offers is written `cell.<name>` in Blood; Blood has no imports.

## For apps written in Blood

| Page | Is |
|---|---|
| [cell.App](api-app.html) | the trait your state implements: `view` and `on` |
| [cell.run, cell.run_themed](api-run.html) | open a window and run the app |
| [cell.Ui](api-ui.html) | the screen being written: every component call |
| [Ui.screen and Ui.quit](api-ui-screen.html) | ready-made operations; closing the window |
| [Shortcuts and timers](api-shortcuts-timers.html) | `Ui.shortcut`, `Ui.every`, `e.ticked()` |
| [cell.Event](api-event.html) | what the user did |
| [cell.Layout](api-layout.html) | how a row or column lays out its children |
| [cell.Theme](api-theme.html) | the colours components use |

## Recipes (FormOps)

| Page | Is |
|---|---|
| [FormOps](api-formops.html) | the operations builder and the id scheme |
| [Building blocks](api-formops-basic.html) | `create`, `add`, `style`, `prop`, `text`, `place`, `form`, `quit` |
| [Recipes](api-formops-recipes.html) | every component recipe with its signature |
| [Part ids](api-formops-parts.html) | which part of each component presses or edits as which id |

## Styles

| Page | Is |
|---|---|
| [Style keys](api-style.html) | every key the core reads |
| [Flex](api-style-flex.html), [Size](api-style-size.html), [Spacing](api-style-spacing.html), [Position](api-style-position.html) | layout keys |
| [Colours](api-style-colours.html), [Borders and shadow](api-style-borders.html), [Text](api-style-text.html) | look keys |
| [Style groups](api-style-groups.html) | hover, pressed and scroll-content styles |

## Helpers

| Page | Is |
|---|---|
| [Built-in icons](api-icons.html) | the `cell:` names |
| [Date and time helpers](api-helpers-dates.html) | `days_in_month`, `weekday`, `month_step`, `time_step`, … |
| [Text and item helpers](api-helpers-text.html) | `item_text`, `initials`, `tree_toggle`, `page_of_part`, … |

## The core

| Page | Is |
|---|---|
| [Tree](api-tree.html) | the element tree and `Tree.apply_ops` |
| [Tree.sync](api-tree-sync.html) | the diff |
| [Tree.layout and Frames](api-layout-engine.html) | the flexbox pass |
| [Metrics](api-metrics.html) | text widths |
| [Look and colours](api-look.html) | `Look`, `Len`, `Rgba`, `css_colour` |

## Hosts

| Page | Is |
|---|---|
| [GPU host](api-gpu-host.html) | `run_gpu`, `GpuMsg`, `draw_with`, `load_images` |
| [JS host interface](api-js-host.html) | the `__cell` object a TSX runtime gives the host |

## For TSX apps

| Page | Is |
|---|---|
| [Runtime module](api-tsx-runtime.html) | signals, effects, `mount`, elements |
| [Compiled TSX calls](api-tsx-rt.html) | `element`, `insert`, `cond`, `each`, … |
| [Base components](api-tsx-base.html) | `Input`, `Select`, `Switch`, `Button`, … |
| [Environment](api-tsx-env.html) | `windowSize`, `colorScheme`, `platform`, `appInfo` |
| [Storage and clipboard](api-tsx-storage.html) | `Storage`, `Clipboard` |
| [Keyboard](api-tsx-keymap.html) | `keymap`, `Keyboard` |
| [Desktop menus](api-tsx-desktop.html) | `Window`, `Menu` |
