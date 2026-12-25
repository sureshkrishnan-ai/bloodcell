# TSX apps on Bloodcell

Write a Bloodcell app's screens in TSX and get the same components, drawn by the same host, as a Blood app. The
main pattern: **UI in TSX, logic in Blood** — the app's own Blood functions are services the TSX calls.

```tsx
import { mount, useState, host, Column, Text, TextField, PrimaryButton } from "cell";

function App() {
  const [name, setName] = useState("");
  return (
    <Column gap={12} padding={24}>
      <Text>What is your name?</Text>
      <TextField value={name} placeholder="Type your name" onChange={setName} />
      <PrimaryButton onPress={() => host.call("greet.save", { name })}>Save</PrimaryButton>
    </Column>
  );
}
mount(App);
```

## Two runtimes, one engine

| Import | Runtime | What it is for |
|---|---|---|
| `"cell"` | `runtime/ui` (this page) | **Bloodcell's components.** Every component a Blood app has (127 elements, generated from one table), hooks (`useState`, `useEffect`, ...), Blood services (`host.call`). New apps. |
| `"nsh"`, `"nsh/base"`, `"nsh/desktop"`, `"nsh/mobile"`, `"nsh/base/plot"`, `"nsh:rt"` | `runtime/` | **CrabOS's TSX apps unchanged**: NSH's module names, signals, the compiled `nsh:rt` calls, View/Text/Input primitives, and now Canvas, List, Dialog, NumberInput, ... (coverage below). `host.call` reaches the app's Blood services the same way. |

Both run in **QuickJS** (C, MIT, `native/quickjs`) inside the Blood program, and both end in Bloodcell's core tree
and its GPU host (the Linux host of the Blood apps: `ui` on wgpu).

```
 App.tsx --(Bun: TSX -> JS, build time)--> app.js --(QuickJS in the program)--> runtime/ui: components + hooks
                                                                                   | one line per component
                                                                                   v
   src/js/tsx_app.blood: TsxApp (a cell.App) parses it -> the same cell.Ui call per component a Blood app makes
   (src/js/tsx_ui.gen.blood) -> Bloodcell core tree -> GPU host. cell.Event -> the JS handler (onPress, onChange, ...)
   host.call("x.y", data) -> blood_cell_tsx_dispatch (C callback) -> the app's Blood function (services.gen.blood)
```

## Building and running

```sh
tools/tsx/build.sh apps/tasks-tsx            # services + bundle + `blood build` -> apps/tasks-tsx/.bloodwork/bin/tasks_tsx
tools/tsx/build.sh apps/gallery-tsx bundle   # just the bundle -> apps/gallery-tsx/.bloodwork/app.js
./cell-demos ui apps/gallery-tsx/.bloodwork/app.js "Gallery" 1100 760   # any bundle, no Blood services
tools/tsx/test.sh                             # per-component tests, headless; parity; JS-side tests
```

`build.sh linux` makes **one native program**: the app's Blood code compiled natively, QuickJS, the TSX runtime and
the app's bundle (embedded as a Blood string constant, `bundle.gen.blood`). An app folder has `App.tsx`,
`tsconfig.json` (`"jsxImportSource": "cell"`, paths to `runtime/ui`), and optionally `package.blood` + Blood files
(its logic and services, its `main`). Without `package.blood` a package is generated around the bundle.

Type checking: `runtime/ui/index.d.ts` + `components.gen.d.ts` give every component's props and events (TS
completion in any TS editor; `tsc --noEmit -p apps/<app>` checks; Bun only strips types).

## The bridge (generic)

One table, `tsx/spec.mjs`, says for each component: the TSX tag, the `cell.Ui` method, its arguments in order with
their types and defaults, and its events. `tools/tsx/gen.mjs` generates from it:

* `runtime/ui/components.gen.js` — the components and the encode/event table the runtime uses,
* `runtime/ui/components.gen.d.ts` — typed props and handlers,
* `src/js/tsx_ui.gen.blood` — node kind -> the `cell.Ui` call (`if kind == "DataTable" { u.data_table(t.key(i), ...) }`),
* the mapping table below.

Adding a component to Bloodcell = one line in the spec. `tools/tsx/parity.mjs` fails when a palette component or
a `pub fn Ui.*` has neither a TSX element nor a listed reason.

**Tree protocol.** A render produces one line per component: `id parent Tag key slot prop=value ...` (tabs; `\t \n
\\` escaped). Values are typed by the spec: arrays of strings become lines, number arrays commas, rows tabs and
lines, `paint` ops lines. Every element also takes `style` (Ui.style keys), `className` (Ui.class), `shadow`,
`gradient`, `clip`, `slot` and `onEvent`. Two-pane components (Split, Resizable, HoverCard, SidebarLayout, ...)
take their first and second child; Dock takes children with `slot` = the tab name; VirtualList takes `renderRow(i)`.

**Events.** Blood's `cell.Event { kind, key, text, index }` goes to the component with that key; the spec maps each
kind to its handler and value: `press` -> `onPress()`, `press:!checked` -> `onChange(!checked)` (Checkbox, Switch,
Chip, ToggleButton), `change` -> `onChange(text)` (`num`: a number), `choose` -> `onSelect(index)`, `sort` /
`drop` / `menu` -> the whole event, `tick` -> Timer's `onTick`, `file` -> Watch's `onChange`, `exec` -> Exec's
`onResult`. A field or choice whose value prop the app leaves out keeps what the user did (uncontrolled).

**Re-render cost.** A render runs only when state changed (`setState`, an uncontrolled field, a Blood push); an
event whose handler changes nothing costs no render. Large values (a DataTable's rows) are escaped once while they
stay the same object. Keys are tree positions (`r.1.0.3`) or `id`. A VirtualList asks `renderRow` only for the rows
near its scroll offset (± 10). Blood then writes the screen from the parsed tree exactly as for a Blood app (Blood
apps also write their whole screen per event; the core tree keeps only what changed).

## Blood services ("UI in TSX, logic in Blood")

The TSX side looks like CrabOS's `host` (`apps/settings/api.ts`: `host.available(); await host.call(name, data)`):

| TSX | What it does |
|---|---|
| `host.call(name, data)` | runs the Blood function after this frame is shown; a Promise of its JSON answer, rejected with a `HostError` (Blood's message) |
| `host.callSync(name, data)` | runs it now and returns the answer (quick reads); throws a `HostError` |
| `host.on(name, fn)` / `useBlood(name, init)` | Blood -> TSX pushes (`cell.tsx_push(name, json)` in Blood) |
| `host.available()` | the program has Blood services |
| `services.area.verb(data)` | typed wrappers generated from the Blood signatures (`services.gen.ts`) |

The Blood side is the app's own code, marked with doc lines:

```blood
/// @host-state
pub struct TasksApp { st: Store = Store {}, dir: str = "", today: i64 = 0 }

/// Ticks a task done or open again.
/// @host "tasks.setDone"
pub fn tasks_set_done(mut s: TasksApp, a: DoneArg) needs { cell.Js, std.sys.Fs } { ... }

/// The screen's data for a view (quick: answered at once).
/// @host "tasks.view" sync
pub fn tasks_view(s: TasksApp, a: ViewArg) -> Snapshot { ... }
```

`tools/tsx/services.mjs <app>` reads them and writes `services.gen.blood` and `services.gen.ts` (the interfaces of
the `@derive(std.Json)` structs and the typed wrappers). Rules: the first parameter may be the state (`@host-state`
type, borrowed or `mut`); the other (at most one) is the call's data, decoded from JSON; the result is encoded to
JSON (none: `undefined`); a `cell.HostResult` result fails the call when its `error` is set (the JS Error's message).

`main` provides the generated layer around the window:

```blood
let state = std.hot.box_new<TasksApp>(move app)
provide { AppCalls(state) } { cell.run_tsx_with("Tasks", 1060.0, 700.0, APP_JS, cell.Theme.system(), state) }
```

How a call travels:

* **`host.call` (async)**: the JS queues it and asks for a tick; on that tick (the frame showing "busy" is already
  drawn) the window loop takes the queue (`__cellui.calls()`) and runs each call through `cell.TsxCalls` — the
  `AppCalls` layer, which takes the state out of its `std.hot` box, runs the function with the files, programs,
  environment and clock `main` provides, and puts the state back — then hands the answers to the JS
  (`__cellui.answer`), which resolves the Promises and renders.
* **`host.callSync`**: QuickJS calls `__blood_call(name, json)` (C, `native/quickjs/cell_quickjs.c`), which calls
  `blood_cell_tsx_dispatch(ctx)`, a `@c_fn` the generated code defines (a weak symbol: a program without services
  throws "this app has no Blood services"). Blood gives a C callback no services but extern ones, so only calls
  marked `sync` and needing nothing but the state and `cell.Js` (pushes) go this way: reads of the state, quick
  computations. Anything that touches files or runs programs is `host.call`.
* **Blood -> TSX**: `cell.tsx_push(name, json)` from a service; the JS gets it after the call
  (`host.on(name, fn)`, `useBlood(name, init)`).

**Threads.** Services run on the UI thread, between frames. A slow one (a tool that waits 4 s) holds the window that
long; the screen drawn before it shows the busy state. Running services on a worker needs the state shareable across
threads (Blood's `Shared<T>` / `fork`) and a wake-up of the window loop when the answer comes: not done yet.

The NSH runtime (CrabOS bundles) uses the same path: its `host.call` queue is served by `cell.run_gpu`'s loop
(`cell.tsx_set_services(state)` + `provide { AppCalls(state) }`).

## Hosts

| Host | Status |
|---|---|
| **Linux desktop (GPU host, Blood `ui` on wgpu)** — the host the Blood apps use | **works**: `cell.run_tsx` / `cell-demos ui`; `TsxApp` is a `cell.App`, so it goes through `cell.run_sys` like any Blood app (saves, watches, programs, ticks, shortcuts). |
| Linux, GTK (`cell-demos tsx`, `runtime/simple`) | the first experiment (5 kinds); kept, superseded by the above. |
| **Web** (wasm) | **designed, not built.** The simpler correct choice is the **browser's own JS engine**, not QuickJS compiled to wasm: the Blood wasm already runs inside a JS page, wasm32-unknown-unknown has no libc for QuickJS, and the page's engine is faster. The pieces: the `Js` service's functions as wasm imports (`ffi … ld_flags: ["--allow-undefined"]`) answered by a small `cell-js-host.js` that `eval`s the bundle in the page and implements `blood_cell_js_call`/`result_copy`/`set_global`; `__blood_call` calls the app's exported `blood_cell_tsx_dispatch` synchronously (JS can call wasm exports at once). `TsxApp` and the bridge are unchanged (bloodgen_web already runs any `cell.App`). Missing: the `@target` for wasm on the `Js` externs, and the JS host file. |
| **Android** | **designed, not built.** QuickJS in the APK: its C (≈1 MB) compiled by the NDK into the app's .so next to the Blood code (bloodgen_android copies the core; it needs `src/js` and the C sources added to its package's `android` Link), `TsxApp` as the app (`APP_STEP` with state through JSON: the JS state lives in QuickJS, so only the tree text crosses). |
| Terminal (celltui) | not done: celltui is a separate component set (53 TUI components on batatui). |

## Measurements

MEASUREMENTS

## Mapping: TSX <-> Blood

Generated from `tsx/spec.mjs` (`bun tools/tsx/gen.mjs`). Palette = the Bloodwork palette entries it covers.

<!-- GENERATED:MAP -->
| Page | TSX | Props | Events | Blood | Palette |
|---|---|---|---|---|---|
| Layout | `<Column>` | layout props children |  | `ui.col(l, body)` | Panel |
| Layout | `<Row>` | layout props children |  | `ui.row(l, body)` |  |
| Layout | `<Card>` | children |  | `ui.card(body)` | Card |
| Layout | `<Scroll>` | layout props children |  | `ui.scroll(l, body)` |  |
| Layout | `<TapRow>` | layout props children | `onPress` (press) | `ui.tap_row(key, l, body)` |  |
| Layout | `<TapColumn>` | layout props children | `onPress` (press) | `ui.tap_col(key, l, body)` |  |
| Layout | `<Spacer>` |  |  | `ui.spacer()` |  |
| Layout | `<Grid>` | `columns` `gap` children |  | `ui.grid(columns, gap, body)` |  |
| Layout | `<Split>` | `ratio` children 2nd child |  | `ui.split(ratio, first, second)` | SplitView |
| Layout | `<Resizable>` | `ratio` children 2nd child | `onChange` (change:num) | `ui.resizable(key, ratio, first, second)` | Splitter |
| Layout | `<ResizableRows>` | `ratio` children 2nd child | `onChange` (change:num) | `ui.resizable_rows(key, ratio, first, second)` |  |
| Layout | `<SidebarLayout>` | `width` children 2nd child |  | `ui.sidebar_layout(key, width, side, main)` |  |
| Layout | `<Expander>` | `title` `open` children | `onToggle` (press:!open), `onPress` (press) | `ui.expander(key, title, open, body)` |  |
| Layout | `<NavStack>` | `pages` `depth` | `onBack` (choose) | `ui.nav_stack(key, pages, depth)` | PageStack |
| Layout | `<Hero>` | `title` `text` `button` `picture` | `onPress` (press) | `ui.hero(key, title, text, button, picture)` | Hero |
| Layout | `<ContentCard>` | `title` `subtitle` `media` `text` `actions` | `onAction` (choose) | `ui.content_card(key, title, subtitle, media, text, actions)` |  |
| Layout | `<Dock>` | `layout` `height` children slot=tab | `onChange` (change) | `ui.dock(key, layout, height, body)` | Dock |
| Layout | `<Dragger>` | `width` `height` children | `onDrag` (drag:text) | `ui.dragger(key, w, h, body)` |  |
| Basic | `<Text>` | `text` / text `size` `color` `bold` |  | `text (by hand)` | Label |
| Basic | `<Caption>` | `text` / text |  | `ui.caption(text)` |  |
| Basic | `<Title>` | `text` / text |  | `ui.title(text)` |  |
| Basic | `<Button>` | `caption` / text | `onPress` (press) | `ui.button(key, caption)` | Button |
| Basic | `<PrimaryButton>` | `caption` / text | `onPress` (press) | `ui.primary(key, caption)` |  |
| Basic | `<ToggleButton>` | `caption` / text `checked` | `onChange` (press:!checked), `onPress` (press) | `ui.toggle(key, caption, on)` | Toggle |
| Basic | `<Divider>` |  |  | `ui.divider()` | Divider |
| Basic | `<Badge>` | `text` / text |  | `ui.badge(text)` | Badge |
| Basic | `<Image>` | `src` `width` `height` `fit` |  | `ui.picture(src, w, h, fit)` | Image |
| Basic | `<Icon>` | `src` `size` |  | `ui.icon(src, size)` |  |
| Basic | `<Link>` | `text` / text | `onPress` (press) | `ui.link(key, text)` | Link |
| Basic | `<Avatar>` | `name` `size` |  | `ui.avatar(name, size)` | Avatar |
| Basic | `<Chip>` | `text` / text `checked` | `onChange` (press:!checked), `onPress` (press) | `ui.chip(key, text, on)` | Chip |
| Basic | `<Timer>` | `ms` | `onTick` (tick:text) | `every (by hand)` | Timer |
| Basic | `<Shortcut>` | `combo` | `onPress` (press) | `shortcut (by hand)` | Action |
| Lists | `<ListBox>` | `items` `selected` `height` | `onSelect` (choose) | `ui.list(key, items, selected, height)` | ListBox |
| Lists | `<Tabs>` | `items` `selected` | `onSelect` (choose) | `ui.tabs(key, items, selected)` | Tabs |
| Lists | `<Menu>` | `caption` `items` | `onSelect` (choose) | `ui.menu(key, caption, items)` | Menu |
| Lists | `<Breadcrumb>` | `items` | `onSelect` (choose) | `ui.breadcrumb(key, items)` | Breadcrumb |
| Lists | `<Accordion>` | `items` `open` | `onSelect` (choose) | `ui.accordion(key, items, open)` | Accordion |
| Lists | `<Toolbar>` | `items` | `onSelect` (choose) | `ui.toolbar(key, items)` | Toolbar |
| Lists | `<NavBar>` | `title` `back` `actions` | `onSelect` (choose) | `ui.nav_bar(key, title, back, actions)` | NavBar |
| Lists | `<Combobox>` | `value` `items` `placeholder` | `onChange` (change), `onSelect` (choose) | `ui.combobox(key, value, items, placeholder)` | Combobox |
| Lists | `<ListView>` | `items` `selected` `height` | `onSelect` (choose) | `ui.list_view(key, items, selected, height)` | ListView |
| Lists | `<DragList>` | `items` `target` | `onDrop` (drop:ev), `onSelect` (choose) | `ui.drag_list(key, items, target)` | DragList |
| Lists | `<VirtualList>` | `count` `rowHeight` `height` `renderRow(i)` | `onScroll` (scroll:num) | `ui.virtual_list(key, count, rowHeight, height, row)` | VirtualList |
| Inputs | `<TextField>` | `value` `placeholder` | `onChange` (change) | `ui.text_box(key, value, placeholder)` | Input |
| Inputs | `<NumberField>` | `value` `step` | `onChange` (change:num) | `ui.number(key, value, step)` | NumberInput |
| Inputs | `<Checkbox>` | `caption` / text `checked` | `onChange` (press:!checked), `onPress` (press) | `ui.check(key, caption, on)` | CheckBox |
| Inputs | `<Radio>` | `caption` / text `checked` | `onPress` (press) | `ui.radio(key, caption, on)` | Radio |
| Inputs | `<Switch>` | `caption` / text `checked` | `onChange` (press:!checked), `onPress` (press) | `ui.switch(key, caption, on)` | Switch |
| Inputs | `<Slider>` | `value` `min` `max` | `onChange` (change:num) | `ui.slider(key, value, lo, hi)` | Slider |
| Inputs | `<Segmented>` | `items` `selected` | `onSelect` (choose) | `ui.segmented(key, items, selected)` | Segmented |
| Inputs | `<Select>` | `items` `selected` | `onSelect` (choose) | `ui.select(key, items, selected)` | Select |
| Inputs | `<TextArea>` | `value` `placeholder` `height` | `onChange` (change) | `ui.text_area(key, value, placeholder, height)` | TextArea |
| Inputs | `<PasswordField>` | `value` `placeholder` | `onChange` (change) | `ui.password(key, value, placeholder)` | Password |
| Inputs | `<SearchField>` | `value` `placeholder` | `onChange` (change) | `ui.search(key, value, placeholder)` | SearchBox |
| Inputs | `<Rating>` | `value` `count` | `onChange` (choose) | `ui.rating(key, value, count)` | Rating |
| Inputs | `<ToggleGroup>` | `items` `selected` | `onToggle` (choose) | `ui.toggle_group(key, items, selected)` | ToggleGroup |
| Inputs | `<ColorPicker>` | `value` | `onChange` (change) | `ui.color_picker(key, value)` | ColorPicker |
| Inputs | `<OtpField>` | `value` `length` | `onChange` (change) | `ui.otp(key, value, length)` | OtpInput |
| Inputs | `<EmojiPicker>` | `category` `query` `height` | `onCategory` (choose), `onSearch` (search), `onPick` (change) | `ui.emoji_picker(key, category, query, height)` | EmojiPicker |
| Inputs | `<Checkbox3>` | `caption` / text `state` | `onPress` (press) | `ui.check3(key, caption, state)` | CheckBox3 |
| Inputs | `<RangeSlider>` | `low` `high` `min` `max` | `onChange` (change) | `ui.range_slider(key, lo, hi, min, max)` | RangeSlider |
| Inputs | `<TagInput>` | `tags` `draft` `placeholder` | `onDraft` (change), `onAdd` (press), `onRemove` (choose) | `ui.tag_input(key, tags, draft, placeholder)` | TagInput |
| Inputs | `<ShortcutInput>` | `value` `placeholder` | `onChange` (change) | `ui.shortcut_input(key, value, placeholder)` | ShortcutInput |
| Inputs | `<CodeEditor>` | `value` `lang` `height` | `onChange` (change) | `ui.code_editor(key, value, lang, height)` | CodeEditor |
| Inputs | `<RichEditor>` | `value` `height` | `onChange` (change) | `ui.rich_editor(key, value, height)` | RichEditor |
| Dates | `<Calendar>` | `value` | `onChange` (change) | `ui.calendar(key, value)` | Calendar |
| Dates | `<DatePicker>` | `value` `placeholder` | `onChange` (change) | `ui.date_picker(key, value, placeholder)` | DatePicker |
| Dates | `<TimeField>` | `value` | `onChange` (change) | `ui.time_field(key, value)` | TimeField |
| Dates | `<DateRange>` | `value` | `onChange` (change) | `ui.date_range(key, value)` | DateRange |
| Data | `<Table>` | `columns` `rows` `selected` `height` | `onSelect` (choose) | `ui.table(key, columns, rows, selected, height)` | Table |
| Data | `<Tree>` | `items` `selected` `height` | `onSelect` (choose) | `ui.tree(key, items, selected, height)` | TreeView |
| Data | `<BarChart>` | `values` `labels` `height` |  | `ui.bar_chart(values, labels, height)` | BarChart |
| Data | `<Pagination>` | `pages` `current` | `onChange` (choose) | `ui.pagination(key, pages, current)` | Pagination |
| Data | `<LineChart>` | `series` `labels` `height` |  | `ui.line_chart(series, labels, height)` | LineChart |
| Data | `<DonutChart>` | `values` `labels` `size` |  | `ui.donut_chart(values, labels, size)` | DonutChart |
| Data | `<Stat>` | `caption` `value` `change` |  | `ui.stat(caption, value, change)` | Stat |
| Data | `<Timeline>` | `items` |  | `ui.timeline(items)` | Timeline |
| Data | `<DiffView>` | `before` `after` `height` |  | `ui.diff_view(old, new, height)` | DiffView |
| Data | `<Markdown>` | `text` / text `height` |  | `ui.markdown(text, height)` | Markdown |
| Data | `<DataTable>` | `columns` `rows` table props | `onSort` (sort:ev), `onSelect` (choose), `onCheck` (change) | `ui.data_table(key, columns, rows, v)` | DataTable |
| Data | `<TreeTable>` | `columns` `items` `selected` `height` | `onSelect` (choose) | `ui.tree_table(key, columns, items, selected, height)` | TreeTable |
| Data | `<AreaChart>` | `series` `labels` `height` |  | `ui.area_chart(series, labels, height)` | AreaChart |
| Data | `<ScatterChart>` | `series` `names` `height` |  | `ui.scatter_chart(series, names, height)` | ScatterChart |
| Data | `<PieChart>` | `values` `labels` `size` |  | `ui.pie_chart(values, labels, size)` | PieChart |
| Data | `<MultiBarChart>` | `series` `labels` `names` `stacked` `height` |  | `ui.multi_bar_chart(series, labels, names, stacked, height)` | MultiBarChart |
| Data | `<Sparkline>` | `values` `width` `height` `color` |  | `sparkline (by hand)` | Sparkline |
| Data | `<Canvas>` | `width` `height` `paint` | `onTap` (tap:text) | `ui.canvas(key, w, h, p)` | Canvas |
| Data | `<Terminal>` | `output` `input` `height` | `onInput` (change), `onSubmit` (submit) | `ui.terminal(key, output, input, height)` | Terminal |
| Feedback | `<ProgressBar>` | `value` |  | `ui.progress(value)` | ProgressBar |
| Feedback | `<Alert>` | `kind` `title` `message` / text |  | `ui.alert(kind, title, message)` | Alert |
| Feedback | `<Steps>` | `items` `current` | `onSelect` (choose) | `ui.steps(key, items, current)` | Steps |
| Feedback | `<Spinner>` |  |  | `ui.spinner()` | Spinner |
| Feedback | `<Toast>` | `text` / text `shown` |  | `ui.toast(text, shown)` | Toast |
| Feedback | `<Tooltip>` | `text` children |  | `ui.hover_tip(key, text, trigger)` | Tooltip |
| Feedback | `<Dialog>` | `open` `title` `message` `buttons` | `onSelect` (choose) | `ui.dialog(key, open, title, message, buttons)` | Dialog |
| Feedback | `<Popover>` | `open` `title` `text` `width` | `onClose` (press) | `ui.popover(key, open, title, text, w)` | Popover |
| Feedback | `<Sheet>` | `open` `title` `text` `buttons` | `onSelect` (choose) | `ui.sheet(key, open, title, text, buttons)` | Sheet |
| Feedback | `<CommandPalette>` | `open` `query` `items` | `onQuery` (change), `onSelect` (choose), `onClose` (press) | `ui.command_palette(key, open, query, items)` | CommandPalette |
| Feedback | `<EmptyState>` | `icon` `title` `text` `button` | `onPress` (press) | `ui.empty_state(key, icon, title, text, button)` | EmptyState |
| Feedback | `<Skeleton>` | `lines` |  | `ui.skeleton(lines)` | Skeleton |
| Feedback | `<Kbd>` | `text` / text |  | `ui.kbd(text)` | Kbd |
| Feedback | `<AvatarGroup>` | `names` `limit` `size` |  | `ui.avatar_group(names, limit, size)` | AvatarGroup |
| Feedback | `<BusyBar>` | `phase` |  | `ui.busy_bar(phase)` | BusyBar |
| Feedback | `<StatusBadge>` | `text` / text `kind` `variant` |  | `ui.status_badge(text, kind, variant)` | StatusBadge |
| Feedback | `<HoverCard>` | children 2nd child |  | `ui.hover_card(key, trigger, card)` | HoverCard |
| Media | `<Carousel>` | `items` `index` `height` | `onChange` (choose) | `ui.carousel(key, items, index, height)` | Carousel |
| Media | `<WebView>` | `url` `height` |  | `ui.web_view(url, height)` | WebView |
| Media | `<Video>` | `src` `height` |  | `ui.video(src, height)` | Video |
| Menus | `<TitleBar>` | `icon` `title` | `onSelect` (choose) | `ui.title_bar(key, icon, title)` | TitleBar |
| Menus | `<MenuBar>` | `menus` `y` | `onSelect` (choose:ev) | `ui.menu_bar(key, menus, y)` | MenuBar, MainMenu |
| Menus | `<ContextMenu>` | `open` `x` `y` `items` | `onSelect` (choose:ev) | `ui.context_menu(key, open, x, y, items)` | ContextMenu, PopupMenu |
| Menus | `<SplitButton>` | `caption` / text `items` | `onPress` (press), `onSelect` (choose) | `ui.split_button(key, caption, items)` | SplitButton |
| Effects | `<PointerArea>` | `mode` layout props children | `onPointer` (pointer:text) | `ui.pointer_area(key, mode, l, body)` |  |
| Effects | `<At>` | `x` `y` `width` `height` layout props children |  | `ui.at(x, y, w, h, l, body)` |  |
| Effects | `<Dot>` | `cx` `cy` `r` `color` |  | `ui.dot(cx, cy, r, colour)` |  |
| Effects | `<Blob>` | `x` `y` `width` `height` `radius` `color` |  | `ui.blob(x, y, w, h, r, colour)` |  |
| Effects | `<Ripple>` | `glow` layout props children | `onPress` (press) | `ui.ripple(key, glow, l, body)` |  |
| Effects | `<Tilt>` | `maxDeg` layout props children | `onPointer` (pointer:text) | `ui.tilt(key, maxDeg, l, body)` |  |
| Effects | `<TiltAt>` | `rx` `ry` `glare` `gx` `gy` layout props children |  | `ui.tilt_at(key, rx, ry, glare, gx, gy, l, body)` |  |
| Effects | `<Backdrop>` | `src` layout props children |  | `ui.backdrop(key, src, l, body)` |  |
| Effects | `<Glass>` | glass props layout props children |  | `ui.glass(key, g, l, body)` |  |
| Effects | `<Shader>` | `wgsl` `params` `live` `fallback` layout props |  | `ui.shader(key, wgsl, params, live, fallback, l)` |  |
| App | `<Save>` | `path` `text` |  | `ui.save(path, text)` |  |
| App | `<Forget>` | `path` |  | `ui.forget(path)` |  |
| App | `<Watch>` | `path` | `onChange` (file:text) | `ui.watch(key, path)` |  |
| App | `<Exec>` | `args` | `onResult` (exec:ev) | `ui.exec(key, args)` |  |
<!-- /GENERATED:MAP -->

### Not components (cell.Ui methods with no element)

`style`, `class` (every element's `style` / `className`), `use_theme` (the host follows the system's light/dark),
`label` / `text` (`<Text>`), `every` (`<Timer>`), `shortcut` (`<Shortcut>`), `sparkline_in` (`<Sparkline color>`),
`clip` / `shadow` / `gradient` (props of any element), `quit` (`quit()`), `screen` (designer forms), the internal
`finish`, `flush_later`, `press_closes`, `event_of_*`, `pointer` (onPointer events), `text_width`, the motion
helpers (`spring`, `tween`, `animate`, ...: JS animates with timers / `requestAnimationFrame`), `all_keys` (designer
forms), `smooth` (a query). Added by other work while this was written and not mapped yet: `copy_text`, `use_look`.
The list with reasons: `NOT_COMPONENTS` in `tsx/spec.mjs`.

**Parity:** palette 100/100 GUI components have an element; TUI page (53): exception above. `bun tools/tsx/parity.mjs`.

## CrabOS apps on Bloodcell (NSH compatibility)

CrabOS's apps are TSX compiled by NSH's compiler into `nsh:rt` calls (Solid-style: components run once, signals
update what reads them). Bloodcell runs the **compiled bundle unchanged** (`/opt/crabos/apps/<app>/bundle.js`):
`./cell-demos gpu bundle.js runtime "Clock" 900 600`. The CrabOS sources are not compiled here (that needs NSH's
compiler); copying an app = copying its shipped bundle (and its `assets/`).

Covered for them in this work: `host.call` / `host.on` / `host.available` reach the app's Blood services (the
same bridge); `Canvas` (a 2D context recording lines, fills, arcs, curves, text, transforms onto the plot element;
gradients paint their first colour; no clip, dashes, images), `Path2D`, `List`, `lifecycle`, `openUrl` (Blood
service `app.openUrl`), `pixelRatio`, `Easing`, `nativeComponent` (an empty box), and in `nsh/base`:
`NumberInput`, `Progress`, `TextView`, `Dialog`, `AlertDialog`, `Sheet`, `ContextMenu`, `MenuItem`,
`MenuSeparator`. Headless: Calculator, Clock and Reminders mount (`bun tools/run-bundle.mjs <bundle>`).

What CrabOS apps import from NSH and whether Bloodcell has it (`bun tools/tsx/nsh-coverage.mjs`; weighted by how
many apps use each name):

<!-- GENERATED:NSH -->
75 CrabOS apps; 101 distinct imports from NSH modules: **55 supported** (92% of uses).

| Module | Name | Used by apps | Bloodcell |
|---|---|---|---|
| `nsh` | `mount` | 75 | yes |
| `nsh` | `signal` | 75 | yes |
| `nsh` | `Text` | 75 | yes |
| `nsh` | `View` | 75 | yes |
| `nsh` | `Scroll` | 64 | yes |
| `nsh` | `computed` | 63 | yes |
| `nsh/base` | `Input` | 62 | yes |
| `nsh/desktop` | `isAvailable` | 60 | yes |
| `nsh/desktop` | `Window` | 53 | yes |
| `nsh` | `effect` | 50 | yes |
| `nsh` | `keymap` | 46 | yes |
| `nsh` | `Image` | 41 | yes |
| `nsh` | `Canvas` | 39 | yes |
| `nsh/desktop` | `Menu` | 38 | yes |
| `nsh` | `Storage` | 34 | yes |
| `nsh` | `untracked` | 29 | yes |
| `nsh/base` | `Dialog` | 25 | yes |
| `nsh` | `Clipboard` | 24 | yes |
| `nsh` | `host` | 23 | yes |
| `nsh/base` | `Switch` | 21 | yes |
| `nsh` | `windowSize` | 19 | yes |
| `nsh` | `batch` | 17 | yes |
| `nsh/base` | `Select` | 15 | yes |
| `nsh/mobile` | `BackHandler` | 11 | yes |
| `nsh` | `cleanup` | 10 | yes |
| `nsh` | `createAnimatedValue` | 10 | yes |
| `nsh/base` | `AlertDialog` | 10 | yes |
| `nsh/base` | `Slider` | 10 | yes |
| `nsh` | `lifecycle` | 9 | yes |
| `nsh` | `List` | 9 | yes |
| `nsh` | `nativeComponent` | 9 | yes |
| `nsh` | `safeArea` | 9 | yes |
| `nsh/base` | `Command` | 9 | no |
| `nsh` | `openUrl` | 8 | yes |
| `nsh/base` | `Progress` | 7 | yes |
| `nsh/base` | `Checkbox` | 6 | yes |
| `nsh` | `platform` | 5 | yes |
| `nsh` | `setColorScheme` | 5 | yes |
| `nsh/base` | `DiffView` | 5 | no |
| `nsh/base` | `TextView` | 5 | yes |
| `nsh` | `Video` | 4 | no |
| `nsh` | `WebView` | 4 | no |
| `nsh/base` | `createRichEditor` | 4 | no |
| `nsh/base` | `RichEditor` | 4 | no |
| `nsh` | `Path2D` | 3 | yes |
| `nsh` | `Picker` | 3 | no |
| `nsh/base` | `chain` | 3 | no |
| `nsh/base` | `command` | 3 | no |
| `nsh/base` | `Editor` | 3 | no |
| `nsh/base` | `MenuItem` | 3 | yes |
| `nsh/base` | `StarterKit` | 3 | no |
| `nsh/base` | `TableKit` | 3 | no |
| `nsh/base` | `Tree` | 3 | no |
| `nsh/desktop` | `titleBar` | 3 | no |
| `nsh` | `colorScheme` | 2 | yes |
| `nsh` | `Keyboard` | 2 | yes |
| `nsh` | `pixelRatio` | 2 | yes |
| `nsh/base` | `DataTable` | 2 | no |
| `nsh/base` | `defineExtension` | 2 | no |
| `nsh/base` | `exitSuggestion` | 2 | no |
| `nsh/base` | `insertTable` | 2 | no |
| `nsh/base` | `markdown` | 2 | no |
| `nsh/base` | `Menu` | 2 | no |
| `nsh/base` | `MenuSeparator` | 2 | yes |
| `nsh/base` | `NumberInput` | 2 | yes |
| `nsh/base` | `redo` | 2 | no |
| `nsh/base` | `replaceSuggestion` | 2 | no |
| `nsh/base` | `RichEditorPlugin` | 2 | no |
| `nsh/base` | `setTextSelection` | 2 | no |
| `nsh/base` | `Sheet` | 2 | yes |
| `nsh/base` | `suggestion` | 2 | no |
| `nsh/base` | `undo` | 2 | no |
| `nsh` | `Animated` | 1 | no |
| `nsh` | `AnimatedNode` | 1 | no |
| `nsh` | `Easing` | 1 | yes |
| `nsh` | `keyboardFrame` | 1 | yes |
| `nsh` | `PanResponder` | 1 | no |
| `nsh` | `reduceMotion` | 1 | yes |
| `nsh/base` | `addColumnAfter` | 1 | no |
| `nsh/base` | `addColumnBefore` | 1 | no |
| `nsh/base` | `addRowAfter` | 1 | no |
| `nsh/base` | `addRowBefore` | 1 | no |
| `nsh/base` | `Button` | 1 | yes |
| `nsh/base` | `ContextMenu` | 1 | yes |
| `nsh/base` | `DatePicker` | 1 | no |
| `nsh/base` | `deleteColumn` | 1 | no |
| `nsh/base` | `deleteRow` | 1 | no |
| `nsh/base` | `deleteTable` | 1 | no |
| `nsh/base` | `focus` | 1 | no |
| `nsh/base` | `insertContent` | 1 | no |
| `nsh/base` | `liftListItem` | 1 | no |
| `nsh/base` | `link` | 1 | no |
| `nsh/base` | `ResizablePanel` | 1 | no |
| `nsh/base` | `ResizablePanelGroup` | 1 | no |
| `nsh/base` | `sinkListItem` | 1 | no |
| `nsh/base` | `updateAttributes` | 1 | no |
| `nsh/base/plot` | `Grid` | 1 | yes |
| `nsh/base/plot` | `Line` | 1 | yes |
| `nsh/base/plot` | `Plot` | 1 | yes |
| `nsh/base/plot` | `PlotAxis` | 1 | yes |
| `nsh/desktop` | `Application` | 1 | no |
<!-- /GENERATED:NSH -->
