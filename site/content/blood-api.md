# Writing apps in Blood

## The app

```blood
impl cell.App for MyState {
    fn view(s: Self, mut ui: cell.Ui) { … }      // the whole screen, from the state
    fn on(mut s: Self, e: cell.Event) { … }      // what an event does to the state
}
pub fn main() -> u8 {
    provide { std.sys.SystemFs } { provide { ui.WindowHost } { cell.run("Title", 400.0, 300.0, MyState {}) } }
}
```

`cell.run` reads pictures from files, so `main` provides file access (`std.sys.SystemFs`) and `package.blood`
declares it: `caps: [.Fs]`.

`cell.run_themed(title, w, h, cell.Theme.light(), state)` picks a theme. Reference: [cell.App](api-app.html),
[cell.run](api-run.html).

## Layout

| Call | Is |
|---|---|
| `ui.col(cell.Layout { … }) { mut ui => … }` | children in a column |
| `ui.row(cell.Layout { … }) { mut ui => … }` | children in a row |
| `ui.card { mut ui => … }` | a raised, rounded column |
| `ui.spacer()` | empty space that takes what is left |

`cell.Layout` fields: `gap`, `pad`, `align` (`start`, `center`, `end`; default stretch), `justify` (`center`,
`end`, `between`), `bg`, `radius`, `grow`, `width`, `height`.

## Components

Every component has its own page under [Components](components.html); [cell.Ui](api-ui.html) lists every call with
its signature. In short:

| Group | Calls |
|---|---|
| Text and buttons | `label`, `caption`, `title`, `button`, `primary`, `link`, `toggle`, `chip`, `badge`, `divider`, `avatar`, `icon`, `picture` |
| Inputs | `text_box`, `text_area`, `password`, `search`, `number`, `check`, `switch`, `radio`, `slider`, `segmented`, `select`, `rating` |
| Dates | `calendar`, `date_picker`, `time_field` |
| Lists and data | `list`, `tabs`, `table`, `tree`, `bar_chart`, `pagination`, `breadcrumb`, `menu` |
| Feedback | `progress`, `spinner`, `alert`, `steps`, `toast`, `dialog` |
| Containers | `col`, `row`, `card`, `spacer`, `expander`, `split`, `scroll` |
| Charts and documents | `line_chart`, `donut_chart`, `stat`, `timeline`, `markdown`, `diff_view` |
| Bars and surfaces | `nav_bar`, `toolbar`, `accordion`, `toggle_group`, `popover`, `sheet`, `command_palette` |
| More inputs and media | `combobox`, `color_picker`, `otp`, `carousel`, `web_view`, `video`, `empty_state`, `skeleton`, `kbd`, `avatar_group` |
| Keys and time | `shortcut(name, combo)`, `every(ms)` |

Items are one per line (`"Small\nMedium\nLarge"`).

## Events

`e.pressed(key)`, `e.changed(key)`, `e.chosen(key)`, `e.ticked()`; the details are in `e.text` and `e.index`. Some
components keep a little state of their own between screens (a calendar's month, a tree's open rows, which
menu is open): the `Ui` remembers it, so your state holds only your values. Reference: [cell.Event](api-event.html).

## Theme

`cell.Theme` has `bg`, `fg`, `muted`, `field`, `raised`, `accent`, `on_accent`, `dark`. `Theme.dark()` (default)
and `Theme.light()`. Reference: [cell.Theme](api-theme.html), guide: [Theming](g-theming.html).
