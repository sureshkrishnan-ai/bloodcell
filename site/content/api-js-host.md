# JS host interface

What Bloodcell's JavaScript runtime gives the host, as the global `__cell`. The GPU host calls these through
QuickJS; a new host for TSX apps would call the same.

| Call | Does |
|---|---|
| `__cell.tick(ms)` | sets the time, runs due timers; returns ms to the next timer, or -1 |
| `__cell.ops()` | the [operations](operations.html) queued since the last call (adds `K` and `M` when they changed) |
| `__cell.event(kind, id, json)` | delivers an event to element `id` |
| `__cell.keyString(k)` | a bound shortcut (`"mod+shift+m"`); `"handled"` when a binding ran |
| `__cell.storage()` | the `Storage` contents as JSON when they changed, else `""` |
| `__cell.requests()` | what the app asked of the host (clipboard, blur, window), as JSON |
| `__cell.logs()` | console output since the last call |
| `__cell.gaps()` | the calls the app made that Bloodcell does not do yet, one per line |
| `__cell.tree()` | the tree, one node per line (tests) |
| `__cell.report()` | a headless summary: node count, texts on screen, logs, gaps |
| `__cell.bench(prefix, n)` | times `n` presses of the element whose `testID` starts with `prefix` |
| `__cell.dirty()` | whether operations are waiting |

## Events

| `kind` | Payload | Calls |
|---|---|---|
| `press` | `{}` | `onPress` |
| `change` | `{ text }` | `onChange({ value, text })`, `onChangeText(text)` |
| `layout` | the box: `x`, `y`, `width`, `height`, `origin`, `size` | `onLayout({ bounds, nativeEvent: { layout } })` |
| `resize` | `{ width, height }` | sets `windowSize()` |
| `scheme` | `"dark"` or `"light"` | sets `colorScheme()` |
| `submit`, `focus`, `blur`, `scroll`, `selection`, `hoverIn`, `hoverOut`, `pressIn`, `pressOut`, `menu` | | the matching handler |

The GPU host sends `press`, `change`, `layout`, one `resize` at start, and bound shortcuts through `keyString`. The other kinds have handlers in the
runtime but no host sends them yet.

## Globals the host sets before loading the app

| Global | Is |
|---|---|
| `__cell_scheme` | `"dark"` or `"light"` |
| `__cell_formfactor` | `"desktop"`, `"phone"` or `"tablet"` |
| `__cell_storage` | the stored `Storage` object |
| `__cell_clipboard` | the host's clipboard text, when it has one |
