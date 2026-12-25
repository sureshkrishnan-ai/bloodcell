# cell.Ui

The screen being written. `view` gets one; every call puts a component into the current row or column.

```blood
pub struct Ui {
    ops: FormOps = FormOps {}
    theme: Theme = Theme {}
    w: f32 = 400.0
    h: f32 = 300.0
    …
}
```

You do not make a `Ui`: `cell.run` makes a fresh one for every screen. It remembers a little between screens for
you: which drop-downs and menus are open, a calendar's month, a tree's open rows.

## Containers

| Call | Page |
|---|---|
| `col(l: Layout, body)`, `row(l: Layout, body)` | [Column and row](c-col-row.html) |
| `card(body)` | [Card](c-card.html) |
| `spacer()` | [Spacer](c-spacer.html) |
| `expander(key, title, open: bool, body)` | [Expander](c-expander.html) |
| `split(ratio: f32, first, second)` | [Split](c-split.html) |
| `scroll(l: Layout, body)` | [Scroll view](c-scroll.html) |

## Text, buttons, small pieces

| Call | Page |
|---|---|
| `label(text)`, `caption(text)`, `title(text)` | [Label](c-label.html) |
| `button(key, caption)`, `primary(key, caption)` | [Button](c-button.html) |
| `link(key, text)` | [Link](c-link.html) |
| `toggle(key, caption, on: bool)` | [Toggle](c-toggle.html) |
| `chip(key, text, on: bool)` | [Chip](c-chip.html) |
| `badge(text)` | [Badge](c-badge.html) |
| `divider()` | [Divider](c-divider.html) |
| `avatar(name, size: f32)` | [Avatar](c-avatar.html) |
| `icon(src, size: f32)` | [Icon](c-icon.html) |
| `picture(src, w: f32, h: f32, fit)` | [Picture](c-picture.html) |

## Inputs

| Call | Page |
|---|---|
| `text_box(key, value, placeholder)` | [Text box](c-text-box.html) |
| `text_area(key, value, placeholder, height: f32)` | [Text area](c-text-area.html) |
| `password(key, value, placeholder)` | [Password](c-password.html) |
| `search(key, value, placeholder)` | [Search](c-search.html) |
| `number(key, value: f64, step: f64)` | [Number](c-number.html) |
| `check(key, caption, on: bool)` | [Check box](c-check.html) |
| `switch(key, caption, on: bool)` | [Switch](c-switch.html) |
| `radio(key, caption, on: bool)` | [Radio](c-radio.html) |
| `slider(key, value: f32, lo: f32, hi: f32)` | [Slider](c-slider.html) |
| `segmented(key, items, selected: i64)` | [Segmented](c-segmented.html) |
| `select(key, items, selected: i64)` | [Select](c-select.html) |
| `rating(key, value: i64, count: i64)` | [Rating](c-rating.html) |
| `calendar(key, value)` | [Calendar](c-calendar.html) |
| `date_picker(key, value, placeholder)` | [Date picker](c-date-picker.html) |
| `time_field(key, value)` | [Time field](c-time-field.html) |

## Lists and data

| Call | Page |
|---|---|
| `list(key, items, selected: i64, height: f32)` | [List](c-list.html) |
| `tabs(key, items, selected: i64)` | [Tabs](c-tabs.html) |
| `table(key, columns, rows, selected: i64, height: f32)` | [Table](c-table.html) |
| `tree(key, items, selected: i64, height: f32)` | [Tree](c-tree.html) |
| `bar_chart(values, labels, height: f32)` | [Bar chart](c-bar-chart.html) |
| `pagination(key, pages: i64, current: i64)` | [Pagination](c-pagination.html) |
| `breadcrumb(key, items)` | [Breadcrumb](c-breadcrumb.html) |
| `menu(key, caption, items)` | [Menu](c-menu.html) |

## Feedback and overlays

| Call | Page |
|---|---|
| `progress(value: f32)` | [Progress](c-progress.html) |
| `spinner()` | [Spinner](c-spinner.html) |
| `alert(kind, title, message)` | [Alert](c-alert.html) |
| `steps(key, items, current: i64)` | [Steps](c-steps.html) |
| `toast(text, shown: bool)` | [Toast](c-toast.html) |
| `dialog(key, open: bool, title, message, buttons)` | [Dialog](c-dialog.html) |

## Charts, documents, small pieces

| Call | Page |
|---|---|
| `line_chart(series, labels, height: f32)` | [Line chart](c-line-chart.html) |
| `donut_chart(values, labels, size: f32)` | [Donut chart](c-donut-chart.html) |
| `markdown(text, height: f32)` | [Markdown](c-markdown.html) |
| `diff_view(old, new, height: f32)` | [Diff view](c-diff-view.html) |
| `stat(caption, value, change)` | [Stat](c-stat.html) |
| `timeline(items)` | [Timeline](c-timeline.html) |
| `empty_state(key, icon, title, text, button)` | [Empty state](c-empty-state.html) |
| `skeleton(lines: i64)` | [Skeleton](c-skeleton.html) |
| `kbd(text)` | [Key cap](c-kbd.html) |
| `avatar_group(names, limit: i64, size: f32)` | [Avatar group](c-avatar-group.html) |

## Sections, bars and surfaces

| Call | Page |
|---|---|
| `accordion(key, items, open: i64)` | [Accordion](c-accordion.html) |
| `toggle_group(key, items, selected)` | [Toggle group](c-toggle-group.html) |
| `toolbar(key, items)` | [Toolbar](c-toolbar.html) |
| `nav_bar(key, title, back, actions)` | [Nav bar](c-nav-bar.html) |
| `popover(key, open: bool, title, text, w: f32)` | [Popover](c-popover.html) |
| `sheet(key, open: bool, title, text, buttons)` | [Sheet](c-sheet.html) |
| `command_palette(key, open: bool, query, items)` | [Command palette](c-command-palette.html) |

## Pickers and media

| Call | Page |
|---|---|
| `combobox(key, value, items, placeholder)` | [Combobox](c-combobox.html) |
| `color_picker(key, value)` | [Colour picker](c-color-picker.html) |
| `otp(key, value, length: i64)` | [One-time code](c-otp.html) |
| `carousel(key, items, index: i64, height: f32)` | [Carousel](c-carousel.html) |
| `web_view(url, height: f32)` | [Web view](c-web-view.html) |
| `video(src, height: f32)` | [Video](c-video.html) |

## Keys and time

| Call | Page |
|---|---|
| `shortcut(name, combo)` | [Shortcuts and timers](api-shortcuts-timers.html) |
| `every(ms: u64)` | [Shortcuts and timers](api-shortcuts-timers.html) |

## Whole screen

| Call | Page |
|---|---|
| `screen(ops)` | [Ui.screen](api-ui-screen.html) |
| `quit()` | [Ui.quit](api-ui-screen.html) |
| `finish()` | ends a screen: writes its shortcuts as a `K` operation (`cell.run` and the Android step call it) |

## Turning host input into events

| Function | Does |
|---|---|
| `Ui.event_of_press(mut u, id: u64) -> Event` | what a press on element `id` means on this screen |
| `Ui.event_of_edit(u, id: u64, text: str) -> Event` | what typed text in element `id` means |

`cell.run` calls these; you need them only to write your own host loop.

## Keys

Every call that sends events takes a **key**: a name you choose. Events name it back. Keys only need to be
unique among components that send the same kind of event. All other arguments not marked are `str`.
