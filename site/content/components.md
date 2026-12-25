# Components

Every Bloodcell component, with a page each. Each page shows three ways to use it:

- **Blood:** the `cell.Ui` call, for apps written as code.
- **Designer:** the name in the IDE's palette, with the fields it gives your form (`frmMain.<name>…`).
- **TSX:** the element or component a TSX app uses, where there is one.

All of them come out as the same [screen operations](operations.html), so Linux, Windows, macOS, the web and Android show them the same.
On Android they are real Android views where Android has one: `EditText`, `CheckBox`, `Switch`, `RadioButton`,
`SeekBar`, `ProgressBar`, `ImageView`, `ScrollView`, `WebView`, `VideoView`; charts draw in a `PlotView`; the
rest are layouts with backgrounds and `TextView`s.

Lists of items are one item per line: `"Small\nMedium\nLarge"`. An item written `icon:Text` shows `Text`.

## Text and buttons

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Label, caption, title](c-label.html) | `ui.label(text)` | Label | |
| [Button](c-button.html) | `ui.button(key, caption)`, `ui.primary(…)` | Button | `pressed` |
| [Link](c-link.html) | `ui.link(key, text)` | Link | `pressed` |
| [Toggle button](c-toggle.html) | `ui.toggle(key, caption, on)` | ToggleButton | `pressed` |
| [Chip](c-chip.html) | `ui.chip(key, text, on)` | Chip | `pressed` |
| [Badge](c-badge.html) | `ui.badge(text)` | Badge | |
| [Divider](c-divider.html) | `ui.divider()` | Divider | |
| [Avatar](c-avatar.html) | `ui.avatar(name, size)` | Avatar | |
| [Icon](c-icon.html) | `ui.icon("cell:star", size)` | | |
| [Picture](c-picture.html) | `ui.picture(src, w, h, fit)` | Image | |

## Inputs

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Text box](c-text-box.html) | `ui.text_box(key, value, placeholder)` | TextBox | `changed` |
| [Text area](c-text-area.html) | `ui.text_area(key, value, placeholder, height)` | Memo | `changed` |
| [Password](c-password.html) | `ui.password(key, value, placeholder)` | PasswordBox | `changed` |
| [Search](c-search.html) | `ui.search(key, value, placeholder)` | SearchBox | `changed` |
| [Number](c-number.html) | `ui.number(key, value, step)` | NumberInput | `changed` |
| [Check box](c-check.html) | `ui.check(key, caption, on)` | CheckBox | `pressed` |
| [Switch](c-switch.html) | `ui.switch(key, caption, on)` | Switch | `pressed` |
| [Radio button](c-radio.html) | `ui.radio(key, caption, on)` | RadioButton | `pressed` |
| [Slider](c-slider.html) | `ui.slider(key, value, lo, hi)` | Slider | `changed` |
| [Segmented](c-segmented.html) | `ui.segmented(key, items, selected)` | Segmented | `chosen` |
| [Select](c-select.html) | `ui.select(key, items, selected)` | ComboBox | `chosen` |
| [Rating](c-rating.html) | `ui.rating(key, value, count)` | Rating | `chosen` |

## Dates and times

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Calendar](c-calendar.html) | `ui.calendar(key, value)` | Calendar | `changed` |
| [Date picker](c-date-picker.html) | `ui.date_picker(key, value, placeholder)` | DatePicker | `changed` |
| [Time field](c-time-field.html) | `ui.time_field(key, value)` | TimeField | `changed` |

## Lists and data

| Component | Blood | Designer | Event |
|---|---|---|---|
| [List](c-list.html) | `ui.list(key, items, selected, height)` | ListBox | `chosen` |
| [Tabs](c-tabs.html) | `ui.tabs(key, items, selected)` | Tabs | `chosen` |
| [Table](c-table.html) | `ui.table(key, columns, rows, selected, height)` | Grid | `chosen` |
| [Tree](c-tree.html) | `ui.tree(key, items, selected, height)` | TreeView | `chosen` |
| [Bar chart](c-bar-chart.html) | `ui.bar_chart(values, labels, height)` | BarChart | |
| [Pagination](c-pagination.html) | `ui.pagination(key, pages, current)` | Pagination | `chosen` |
| [Breadcrumb](c-breadcrumb.html) | `ui.breadcrumb(key, items)` | Breadcrumb | `chosen` |
| [Menu](c-menu.html) | `ui.menu(key, caption, items)` | PopupMenu | `chosen` |

## Feedback and overlays

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Progress](c-progress.html) | `ui.progress(value)` | ProgressBar | |
| [Spinner](c-spinner.html) | `ui.spinner()` | Spinner | |
| [Alert](c-alert.html) | `ui.alert(kind, title, message)` | Alert | |
| [Steps](c-steps.html) | `ui.steps(key, items, current)` | Steps | `chosen` |
| [Toast](c-toast.html) | `ui.toast(text, shown)` | Toast | |
| [Tooltip](c-tooltip.html) | | Hint | |
| [Dialog](c-dialog.html) | `ui.dialog(key, open, title, message, buttons)` | Dialog | `chosen` |

| [Popover](c-popover.html) | `ui.popover(key, open, title, text, w)` | Popover | `pressed` |
| [Sheet](c-sheet.html) | `ui.sheet(key, open, title, text, buttons)` | BottomSheet | `chosen` |
| [Command palette](c-command-palette.html) | `ui.command_palette(key, open, query, items)` | CommandPalette | `chosen`, `changed` |
| [Empty state](c-empty-state.html) | `ui.empty_state(key, icon, title, text, button)` | EmptyState | `pressed` |
| [Skeleton](c-skeleton.html) | `ui.skeleton(lines)` | Skeleton | |

Dialogs, sheets, command palettes, toasts and open menus draw over what comes before them: write them last in
your view.

## Charts and documents

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Line chart](c-line-chart.html) | `ui.line_chart(series, labels, height)` | LineChart | |
| [Donut chart](c-donut-chart.html) | `ui.donut_chart(values, labels, size)` | DonutChart | |
| [Stat](c-stat.html) | `ui.stat(caption, value, change)` | StatCard | |
| [Timeline](c-timeline.html) | `ui.timeline(items)` | Timeline | |
| [Markdown](c-markdown.html) | `ui.markdown(text, height)` | Markdown | |
| [Diff view](c-diff-view.html) | `ui.diff_view(old, new, height)` | DiffView | |

## Bars and sections

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Nav bar](c-nav-bar.html) | `ui.nav_bar(key, title, back, actions)` | NavBar | `chosen` |
| [Toolbar](c-toolbar.html) | `ui.toolbar(key, items)` | Toolbar | `chosen` |
| [Accordion](c-accordion.html) | `ui.accordion(key, items, open)` | Accordion | `chosen` |
| [Toggle group](c-toggle-group.html) | `ui.toggle_group(key, items, selected)` | ToggleGroup | `chosen` |

## More inputs and small pieces

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Combobox](c-combobox.html) | `ui.combobox(key, value, items, placeholder)` | Combobox | `changed`, `chosen` |
| [Colour picker](c-color-picker.html) | `ui.color_picker(key, value)` | ColorPicker | `changed` |
| [One-time code](c-otp.html) | `ui.otp(key, value, length)` | OtpInput | `changed` |
| [Key cap](c-kbd.html) | `ui.kbd(text)` | KeyCap | |
| [Avatar group](c-avatar-group.html) | `ui.avatar_group(names, limit, size)` | AvatarGroup | |

## Media

| Component | Blood | Designer | Event |
|---|---|---|---|
| [Carousel](c-carousel.html) | `ui.carousel(key, items, index, height)` | Carousel | `chosen` |
| [Web view](c-web-view.html) | `ui.web_view(url, height)` | WebBrowser | |
| [Video](c-video.html) | `ui.video(src, height)` | MediaPlayer | |

Web view and video are native on Android (`WebView`, `VideoView`); Linux shows a placeholder with the address or
the name.

## Containers

| Container | Blood | Designer |
|---|---|---|
| [Column and row](c-col-row.html) | `ui.col(cell.Layout { … }) { mut ui => … }`, `ui.row(…)` | |
| [Card](c-card.html) | `ui.card { mut ui => … }` | |
| [Spacer](c-spacer.html) | `ui.spacer()` | |
| [Expander](c-expander.html) | `ui.expander(key, title, open) { mut ui => … }` | |
| [Split](c-split.html) | `ui.split(ratio, { … }, { … })` | |
| [Panel](c-panel.html) | | Panel |
| [Scroll view](c-scroll.html) | `ui.scroll(cell.Layout { … }) { mut ui => … }` | TSX `Scroll` |
| [Plot](c-plot.html) | | TSX `Plot` |

## TSX

TSX apps use the same elements:
- `View`, `Text`, `Scroll`, `Image` (`source` or `src`, `resizeMode`), `TextArea`, `Spinner` (also
  `ActivityIndicator`) and `Overlay` from the runtime's main module.
- `Input` (`secureTextEntry` for passwords), `Switch`, `Checkbox`, `Slider`, `ProgressBar`, `Button`,
  `RadioButton`, `RadioGroup`, `Tabs`, `ToggleButton` and `Select` from the base module.

The composite components (table, tree, calendar, …) are Bloodcell recipes for Blood code; in TSX you build them
from these elements. See [Base components](api-tsx-base.html).

## Data, editors and desktop pieces

Components added after the designer palette: Blood only for now.

| Component | Blood | Event |
|---|---|---|
| [Data table](c-data-table.html) | `ui.data_table(key, columns, rows, view)` | sorted, chosen, changed |
| [Tree table](c-tree-table.html) | `ui.tree_table(key, columns, items, selected, height)` | chosen |
| [List view](c-list-view.html) | `ui.list_view(key, items, selected, height)` | chosen |
| [Virtual list](c-virtual-list.html) | `ui.virtual_list(key, count, row_height, height) { i, ui => … }` | scrolled |
| [Drag list](c-drag-list.html) | `ui.drag_list(key, items, target)` | dropped, chosen |
| [More charts](c-charts-more.html) | `ui.area_chart, scatter_chart, pie_chart, multi_bar_chart, sparkline` |  |
| [Canvas](c-canvas.html) | `ui.canvas(key, w, h, paint)` | tapped |
| [Date range](c-date-range.html) | `ui.date_range(key, value)` | changed |
| [Range slider](c-range-slider.html) | `ui.range_slider(key, lo, hi, min, max)` | changed |
| [Tag input](c-tag-input.html) | `ui.tag_input(key, tags, draft, placeholder)` | changed, pressed, chosen |
| [Three-state check box](c-check3.html) | `ui.check3(key, caption, state)` | pressed |
| [Emoji picker](c-emoji-picker.html) | `ui.emoji_picker(key, category, query, height)` | chosen, searched, changed |
| [Shortcut input](c-shortcut-input.html) | `ui.shortcut_input(key, value, placeholder)` | changed |
| [Busy bar](c-busy-bar.html) | `ui.busy_bar(phase)` |  |
| [Status badge](c-status-badge.html) | `ui.status_badge(text, kind, variant)` |  |
| [Title bar](c-title-bar.html) | `ui.title_bar(key, icon, title)` | chosen |
| [Menu bar](c-menu-bar.html) | `ui.menu_bar(key, menus, y)` | chosen |
| [Context menu](c-context-menu.html) | `ui.context_menu(key, open, x, y, items)` | chosen |
| [Split button](c-split-button.html) | `ui.split_button(key, caption, items)` | pressed, chosen |
| [Nav stack](c-nav-stack.html) | `ui.nav_stack(key, pages, depth)` | chosen |
| [Sidebar layout](c-sidebar-layout.html) | `ui.sidebar_layout(key, width) side, main` |  |
| [Grid](c-grid.html) | `ui.grid(columns, gap) { … }` |  |
| [Content card and hero](c-content-card.html) | `ui.content_card(…), ui.hero(…)` | chosen, pressed |
| [Dragger](c-dragger.html) | `ui.dragger(key, w, h) { … }` | dragged |
| [Resizable](c-resizable.html) | `ui.resizable(key, ratio) first, second` | changed |
| [Hover card and hover tip](c-hover-card.html) | `ui.hover_card(key) trigger, card; ui.hover_tip(key, text) trigger` |  |
| [Terminal](c-terminal.html) | `ui.terminal(key, output, input, height)` | changed, submitted |
| [Code editor](c-code-editor.html) | `ui.code_editor(key, value, lang, height)` | changed |
| [Rich editor](c-rich-editor.html) | `ui.rich_editor(key, value, height)` | changed |
| [Dock](c-dock.html) | `ui.dock(key, layout, height) { tab, ui => … }` | changed |
