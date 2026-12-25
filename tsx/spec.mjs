// The one source of truth for Bloodcell's TSX components: each entry maps a TSX element to the cell.Ui call that
// a Blood app writes. tools/tsx/gen.mjs turns it into
//   runtime/ui/components.gen.js   the TSX components (props -> one tree line each)
//   runtime/ui/cell.d.ts           types: props and events of every component (TS completion and checking)
//   src/js/tsx_ui.gen.blood        the Blood side: a tree node -> its cell.Ui call
//   docs/TSX.md                    the mapping table (between the GENERATED markers)
// and tools/tsx/parity.mjs checks it against the IDE palette and every `pub fn Ui.*` in src.
//
// Entry: [tag, ui, page, args, events, doc, palette names]
//   ui      the cell.Ui method (or "*name": written by hand in src/js/tsx_app.blood)
//   page    the gallery page (Basic, Lists, Inputs, Dates, Data, Feedback, Media, Layout, Menus, Effects, App)
//   args    the call's arguments in order: `key`, or `name:type[=default][>prop]`; types:
//             str f32 f64 i64 u64 bool    plain values (prop name: camelCase of name, or the one after >)
//             text                         a string; the element's text children when the prop is not given
//             lines                        string[] (or one string) joined by "\n"
//             csv                          number[] (or a string) joined by ","
//             set                          number[] -> ",0,2," (chosen indices)
//             rows                         string[][] -> one row a line, cells split by tabs
//             tabs                         string[] joined by tabs
//             series                       number[][] -> one series a line, values comma-separated
//             points                       [x, y][][] -> one series a line, "x,y x,y"
//             layout                       Layout from props (gap, padding, align, justify, bg, radius, grow, width, height, className)
//             body / body2                 the first / second child (or children with slot="first"/"second")
//             table                        TableView from props (sort, desc, selected, checks, checked, empty, height)
//             paint                        canvas drawing: an array of [op, ...numbers/strings] (Paint calls)
//             glass                        Glass from props (tint, blur, radius, rim, shadow, backdrop, pill)
//             floats                       number[] -> Vec<f32>
//             strs                         string[] -> Vec<str>
//             rowfn                        virtual list rows: children with slot = the row index (renderRow(i))
//             tabfn                        dock panes: children with slot = the tab's name
//   events  handler prop -> "kind[:value]": kind is cell.Event.kind; value: text (default for change), num,
//           index (default for choose), !prop (the prop's bool flipped), ev (the whole event)
// Every element also takes: id (its key; default: its place), style (Ui.style keys), className (Ui.class),
// shadow {blur, dy, alpha}, gradient {from, to, vertical}, clip, slot, onEvent (every event of its key).

export const COMPONENTS = [
  // ------------------------------------------------------------------------------------------------ Layout
  ["Column", "col", "Layout", "l:layout body:body", {}, "A column: children one under the other.", ["Panel"]],
  ["Row", "row", "Layout", "l:layout body:body", {}, "A row: children side by side.", []],
  ["Card", "card", "Layout", "body:body", {}, "A raised, rounded column.", ["Card"]],
  ["Scroll", "scroll", "Layout", "l:layout body:body", {}, "A column that scrolls (height, or the room left).", []],
  ["TapRow", "tap_row", "Layout", "key l:layout body:body", { onPress: "press" }, "A row pressed as one button.", []],
  ["TapColumn", "tap_col", "Layout", "key l:layout body:body", { onPress: "press" }, "A column pressed as one.", []],
  ["Spacer", "spacer", "Layout", "", {}, "Space that pushes what follows to the end.", []],
  ["Grid", "grid", "Layout", "columns:i64=2 gap:f32=8 body:body", {}, "Rows of `columns` equal cells.", []],
  ["Split", "split", "Layout", "ratio:f32=0.5 first:body second:body2", {}, "Two panes side by side (first takes ratio).", ["SplitView"]],
  ["Resizable", "resizable", "Layout", "key ratio:f32=0.5 first:body second:body2", { onChange: "change:num" }, "Two panes with a drag handle; onChange(ratio).", ["Splitter"]],
  ["ResizableRows", "resizable_rows", "Layout", "key ratio:f32=0.5 first:body second:body2", { onChange: "change:num" }, "Resizable, one pane over the other.", []],
  ["SidebarLayout", "sidebar_layout", "Layout", "key width:f32=220 side:body main:body2", {}, "A sidebar and content; a drawer on narrow screens.", []],
  ["Expander", "expander", "Layout", "key title:str open:bool body:body", { onToggle: "press:!open", onPress: "press" }, "A section that opens and closes.", []],
  ["NavStack", "nav_stack", "Layout", "key pages:lines depth:i64=0", { onBack: "choose" }, "A navigation bar for a stack of pages; onBack(depth).", ["PageStack"]],
  ["Hero", "hero", "Layout", "key title:str text:str button:str picture:str", { onPress: "press" }, "A hero banner with a button.", ["Hero"]],
  ["ContentCard", "content_card", "Layout", "key title:str subtitle:str media:str text:str actions:lines", { onAction: "choose" }, "A card with picture, text and actions.", []],
  ["Dock", "dock", "Layout", "key layout:str height:f32=-1 body:tabfn", { onChange: "change" }, "Groups of draggable tabs; children with slot=tab name.", ["Dock"]],
  ["Dragger", "dragger", "Layout", "key w:f32=-1>width h:f32=-1>height body:body", { onDrag: "drag:text" }, "A box you can drag; onDrag(\"dx dy ...\").", []],
  // ------------------------------------------------------------------------------------------------ Basic
  ["Text", "*text", "Basic", "text:text size:f32=14 color:str bold:bool", {}, "Text; with size/color/bold: Ui.text, else Ui.label.", ["Label"]],
  ["Caption", "caption", "Basic", "text:text", {}, "Grey secondary text.", []],
  ["Title", "title", "Basic", "text:text", {}, "Large text.", []],
  ["Button", "button", "Basic", "key caption:text", { onPress: "press" }, "A push button.", ["Button"]],
  ["PrimaryButton", "primary", "Basic", "key caption:text", { onPress: "press" }, "The main button, in the accent colour.", []],
  ["ToggleButton", "toggle", "Basic", "key caption:text on:bool>checked", { onChange: "press:!checked", onPress: "press" }, "A button that stays down while checked.", ["Toggle"]],
  ["Divider", "divider", "Basic", "", {}, "A thin line.", ["Divider"]],
  ["Badge", "badge", "Basic", "text:text", {}, "A small pill with a count or a word.", ["Badge"]],
  ["Image", "picture", "Basic", "src:str w:f32=120>width h:f32=90>height fit:str=cover", {}, "A picture file or asset:/name.", ["Image"]],
  ["Icon", "icon", "Basic", "src:str size:f32=18", {}, "A built-in icon (cell:star, cell:search, ...).", []],
  ["Link", "link", "Basic", "key text:text", { onPress: "press" }, "Text that acts like a button.", ["Link"]],
  ["Avatar", "avatar", "Basic", "name:str size:f32=40", {}, "Initials in a circle.", ["Avatar"]],
  ["Chip", "chip", "Basic", "key text:text on:bool>checked", { onChange: "press:!checked", onPress: "press" }, "A pill that is on or off.", ["Chip"]],
  ["Timer", "*every", "Basic", "ms:u64=1000", { onTick: "tick:text" }, "Ticks every ms while shown.", ["Timer"]],
  ["Shortcut", "*shortcut", "Basic", "combo:str", { onPress: "press" }, "A keyboard shortcut (\"mod+s\").", ["Action"]],
  // ------------------------------------------------------------------------------------------------ Lists
  ["ListBox", "list", "Lists", "key items:lines selected:i64=-1 height:f32=160", { onSelect: "choose" }, "A list box; rows scroll.", ["ListBox"]],
  ["Tabs", "tabs", "Lists", "key items:lines selected:i64=0", { onSelect: "choose" }, "Tabs.", ["Tabs"]],
  ["Menu", "menu", "Lists", "key caption:str items:lines", { onSelect: "choose" }, "A menu button.", ["Menu"]],
  ["Breadcrumb", "breadcrumb", "Lists", "key items:lines", { onSelect: "choose" }, "A path of places.", ["Breadcrumb"]],
  ["Accordion", "accordion", "Lists", "key items:rows open:i64=-1", { onSelect: "choose" }, "Sections [title, text] that open and close.", ["Accordion"]],
  ["Toolbar", "toolbar", "Lists", "key items:lines", { onSelect: "choose" }, "Tool buttons (\"cell:icon:Label\", \"|\").", ["Toolbar"]],
  ["NavBar", "nav_bar", "Lists", "key title:str back:str actions:lines", { onSelect: "choose" }, "A title bar; onSelect(-1) for back.", ["NavBar"]],
  ["Combobox", "combobox", "Lists", "key value:str items:lines placeholder:str", { onChange: "change", onSelect: "choose" }, "A field with suggestions.", ["Combobox"]],
  ["ListView", "list_view", "Lists", "key items:rows selected:i64=-1 height:f32=-1", { onSelect: "choose" }, "Phone-style rows [lead, title, subtitle, value].", ["ListView"]],
  ["DragList", "drag_list", "Lists", "key items:lines target:str", { onDrop: "drop:ev", onSelect: "choose" }, "Rows you drag into another order.", ["DragList"]],
  ["VirtualList", "virtual_list", "Lists", "key count:u64 rowHeight:f32=32 height:f32=-1 row:rowfn", { onScroll: "scroll:num" }, "Only the rows on screen; renderRow(i).", ["VirtualList"]],
  // ------------------------------------------------------------------------------------------------ Inputs
  ["TextField", "text_box", "Inputs", "key value:str placeholder:str", { onChange: "change" }, "A one-line text field.", ["Input"]],
  ["NumberField", "number", "Inputs", "key value:f64 step:f64=1", { onChange: "change:num" }, "A number with − and +.", ["NumberInput"]],
  ["Checkbox", "check", "Inputs", "key caption:text on:bool>checked", { onChange: "press:!checked", onPress: "press" }, "A check box.", ["CheckBox"]],
  ["Radio", "radio", "Inputs", "key caption:text on:bool>checked", { onPress: "press" }, "A radio button.", ["Radio"]],
  ["Switch", "switch", "Inputs", "key caption:text on:bool>checked", { onChange: "press:!checked", onPress: "press" }, "A switch.", ["Switch"]],
  ["Slider", "slider", "Inputs", "key value:f32 lo:f32=0>min hi:f32=1>max", { onChange: "change:num" }, "A slider.", ["Slider"]],
  ["Segmented", "segmented", "Inputs", "key items:lines selected:i64=0", { onSelect: "choose" }, "One choice of a few.", ["Segmented"]],
  ["Select", "select", "Inputs", "key items:lines selected:i64=0", { onSelect: "choose" }, "A drop-down list.", ["Select"]],
  ["TextArea", "text_area", "Inputs", "key value:str placeholder:str height:f32=100", { onChange: "change" }, "Several lines of text.", ["TextArea"]],
  ["PasswordField", "password", "Inputs", "key value:str placeholder:str=Password", { onChange: "change" }, "A field that shows dots.", ["Password"]],
  ["SearchField", "search", "Inputs", "key value:str placeholder:str=Search", { onChange: "change" }, "A search field with ×.", ["SearchBox"]],
  ["Rating", "rating", "Inputs", "key value:i64 count:i64=5", { onChange: "choose" }, "Stars; onChange(stars).", ["Rating"]],
  ["ToggleGroup", "toggle_group", "Inputs", "key items:lines selected:set", { onToggle: "choose" }, "Choices that can all be on; onToggle(index).", ["ToggleGroup"]],
  ["ColorPicker", "color_picker", "Inputs", "key value:str=#0066cc", { onChange: "change" }, "Swatches and a code field.", ["ColorPicker"]],
  ["OtpField", "otp", "Inputs", "key value:str length:i64=6", { onChange: "change" }, "A one-time code.", ["OtpInput"]],
  ["EmojiPicker", "emoji_picker", "Inputs", "key category:i64=0 query:str height:f32=260", { onCategory: "choose", onSearch: "search", onPick: "change" }, "Category tabs, search, a grid.", ["EmojiPicker"]],
  ["Checkbox3", "check3", "Inputs", "key caption:text state:i64=0", { onPress: "press" }, "Three states: 0 off, 1 on, 2 mixed.", ["CheckBox3"]],
  ["RangeSlider", "range_slider", "Inputs", "key lo:f32=0>low hi:f32=1>high min:f32=0 max:f32=1", { onChange: "change" }, "A range; onChange(\"lo..hi\").", ["RangeSlider"]],
  ["TagInput", "tag_input", "Inputs", "key tags:csv draft:str placeholder:str", { onDraft: "change", onAdd: "press", onRemove: "choose" }, "Tags as chips and a field.", ["TagInput"]],
  ["ShortcutInput", "shortcut_input", "Inputs", "key value:str placeholder:str=Keys", { onChange: "change" }, "Records a key combination.", ["ShortcutInput"]],
  ["CodeEditor", "code_editor", "Inputs", "key value:str lang:str=plain height:f32=200", { onChange: "change" }, "Code with line numbers.", ["CodeEditor"]],
  ["RichEditor", "rich_editor", "Inputs", "key value:str height:f32=200", { onChange: "change" }, "Markdown with format buttons and preview.", ["RichEditor"]],
  // ------------------------------------------------------------------------------------------------ Dates
  ["Calendar", "calendar", "Dates", "key value:str", { onChange: "change" }, "A month calendar (YYYY-MM-DD).", ["Calendar"]],
  ["DatePicker", "date_picker", "Dates", "key value:str placeholder:str=Date", { onChange: "change" }, "A date field with a calendar.", ["DatePicker"]],
  ["TimeField", "time_field", "Dates", "key value:str=09:00", { onChange: "change" }, "A time (HH:MM).", ["TimeField"]],
  ["DateRange", "date_range", "Dates", "key value:str", { onChange: "change" }, "A calendar picking a range.", ["DateRange"]],
  // ------------------------------------------------------------------------------------------------ Data
  ["Table", "table", "Data", "key columns:tabs rows:rows selected:i64=-1 height:f32=200", { onSelect: "choose" }, "A table.", ["Table"]],
  ["Tree", "tree", "Data", "key items:lines selected:i64=-1 height:f32=200", { onSelect: "choose" }, "A tree (two spaces per level).", ["TreeView"]],
  ["BarChart", "bar_chart", "Data", "values:csv labels:lines height:f32=160", {}, "A bar chart.", ["BarChart"]],
  ["Pagination", "pagination", "Data", "key pages:i64=1 current:i64=0", { onChange: "choose" }, "Page buttons.", ["Pagination"]],
  ["LineChart", "line_chart", "Data", "series:series labels:lines height:f32=160", {}, "A line chart.", ["LineChart"]],
  ["DonutChart", "donut_chart", "Data", "values:csv labels:lines size:f32=140", {}, "A donut chart.", ["DonutChart"]],
  ["Stat", "stat", "Data", "caption:str value:str change:str", {}, "A number at a glance.", ["Stat"]],
  ["Timeline", "timeline", "Data", "items:rows", {}, "Events [when, what].", ["Timeline"]],
  ["DiffView", "diff_view", "Data", "old:str>before new:str>after height:f32=160", {}, "Two texts compared line by line.", ["DiffView"]],
  ["Markdown", "markdown", "Data", "text:text height:f32=-1", {}, "Markdown text.", ["Markdown"]],
  ["DataTable", "data_table", "Data", "key columns:tabs rows:rows v:table", { onSort: "sort:ev", onSelect: "choose", onCheck: "change" }, "Sorting, checks, selection.", ["DataTable"]],
  ["TreeTable", "tree_table", "Data", "key columns:tabs items:lines selected:i64=-1 height:f32=200", { onSelect: "choose" }, "A tree with columns.", ["TreeTable"]],
  ["AreaChart", "area_chart", "Data", "series:series labels:lines height:f32=160", {}, "An area chart.", ["AreaChart"]],
  ["ScatterChart", "scatter_chart", "Data", "series:points names:lines height:f32=160", {}, "A scatter chart.", ["ScatterChart"]],
  ["PieChart", "pie_chart", "Data", "values:csv labels:lines size:f32=140", {}, "A pie chart.", ["PieChart"]],
  ["MultiBarChart", "multi_bar_chart", "Data", "series:series labels:lines names:lines stacked:bool height:f32=160", {}, "Bars for several series.", ["MultiBarChart"]],
  ["Sparkline", "*sparkline", "Data", "values:csv w:f32=120>width h:f32=32>height colour:str>color", {}, "A small line (color optional).", ["Sparkline"]],
  ["Canvas", "canvas", "Data", "key w:f32=200>width h:f32=120>height p:paint>paint", { onTap: "tap:text" }, "Drawing: paint=[[\"line\",x1,y1,x2,y2,colour,w], ...].", ["Canvas"]],
  ["Terminal", "terminal", "Data", "key output:str input:str height:f32=200", { onInput: "change", onSubmit: "submit" }, "A terminal-style view.", ["Terminal"]],
  // ------------------------------------------------------------------------------------------------ Feedback
  ["ProgressBar", "progress", "Feedback", "value:f32", {}, "A bar filled 0..1.", ["ProgressBar"]],
  ["Alert", "alert", "Feedback", "kind:str=info title:str message:text", {}, "info, success, warning, error.", ["Alert"]],
  ["Steps", "steps", "Feedback", "key items:lines current:i64=0", { onSelect: "choose" }, "Steps of a task.", ["Steps"]],
  ["Spinner", "spinner", "Feedback", "", {}, "A busy spinner.", ["Spinner"]],
  ["Toast", "toast", "Feedback", "text:text shown:bool=true", {}, "A short message at the bottom.", ["Toast"]],
  ["Tooltip", "hover_tip", "Feedback", "key text:str trigger:body", {}, "A tooltip over its child.", ["Tooltip"]],
  ["Dialog", "dialog", "Feedback", "key open:bool title:str message:str buttons:lines", { onSelect: "choose" }, "A modal dialog.", ["Dialog"]],
  ["Popover", "popover", "Feedback", "key open:bool title:str text:str w:f32=260>width", { onClose: "press" }, "A popover card.", ["Popover"]],
  ["Sheet", "sheet", "Feedback", "key open:bool title:str text:str buttons:lines", { onSelect: "choose" }, "A sheet from the bottom; onSelect(-1) dim.", ["Sheet"]],
  ["CommandPalette", "command_palette", "Feedback", "key open:bool query:str items:lines", { onQuery: "change", onSelect: "choose", onClose: "press" }, "A command palette.", ["CommandPalette"]],
  ["EmptyState", "empty_state", "Feedback", "key icon:str=cell:folder title:str text:str button:str", { onPress: "press" }, "An empty state.", ["EmptyState"]],
  ["Skeleton", "skeleton", "Feedback", "lines:i64=3", {}, "Grey bars where content will come.", ["Skeleton"]],
  ["Kbd", "kbd", "Feedback", "text:text", {}, "A key on the keyboard.", ["Kbd"]],
  ["AvatarGroup", "avatar_group", "Feedback", "names:lines limit:i64=4 size:f32=32", {}, "Overlapping avatars.", ["AvatarGroup"]],
  ["BusyBar", "busy_bar", "Feedback", "phase:i64", {}, "Progress without a known end.", ["BusyBar"]],
  ["StatusBadge", "status_badge", "Feedback", "text:text kind:str=info variant:str=soft", {}, "A status badge.", ["StatusBadge"]],
  ["HoverCard", "hover_card", "Feedback", "key trigger:body card:body2", {}, "A card while the pointer is over the first child.", ["HoverCard"]],
  // ------------------------------------------------------------------------------------------------ Media
  ["Carousel", "carousel", "Media", "key items:lines index:i64=0 height:f32=180", { onChange: "choose" }, "Pictures one at a time.", ["Carousel"]],
  ["WebView", "web_view", "Media", "url:str height:f32=240", {}, "A web page (Android: a web view).", ["WebView"]],
  ["Video", "video", "Media", "src:str height:f32=200", {}, "A video with controls (Android: a player).", ["Video"]],
  // ------------------------------------------------------------------------------------------------ Menus
  ["TitleBar", "title_bar", "Menus", "key icon:str title:str", { onSelect: "choose" }, "A window title bar (0 min, 1 max, 2 close).", ["TitleBar"]],
  ["MenuBar", "menu_bar", "Menus", "key menus:lines y:f32=0", { onSelect: "choose:ev" }, "A menu bar (items two spaces in).", ["MenuBar", "MainMenu"]],
  ["ContextMenu", "context_menu", "Menus", "key open:bool x:f32 y:f32 items:lines", { onSelect: "choose:ev" }, "A context menu at x, y.", ["ContextMenu", "PopupMenu"]],
  ["SplitButton", "split_button", "Menus", "key caption:text items:lines", { onPress: "press", onSelect: "choose" }, "A button with a menu.", ["SplitButton"]],
  // ------------------------------------------------------------------------------------------------ Effects
  ["PointerArea", "pointer_area", "Effects", "key mode:str=hover l:layout body:body", { onPointer: "pointer:text" }, "Follows the pointer (hover, press, pan).", []],
  ["At", "at", "Effects", "x:f32 y:f32 w:f32=-1>width h:f32=-1>height l:layout body:body", {}, "A box at x, y in its parent.", []],
  ["Dot", "dot", "Effects", "cx:f32 cy:f32 r:f32=4 colour:str=#0066cc>color", {}, "A filled circle.", []],
  ["Blob", "blob", "Effects", "x:f32 y:f32 w:f32=40>width h:f32=40>height r:f32=8>radius colour:str=#0066cc>color", {}, "A rounded rectangle.", []],
  ["Ripple", "ripple", "Effects", "key glow:str=#ffffff55 l:layout body:body", { onPress: "press" }, "A button that lights up where pressed.", []],
  ["Tilt", "tilt", "Effects", "key maxDeg:f32=10 l:layout body:body", { onPointer: "pointer:text" }, "A card that tilts toward the pointer.", []],
  ["TiltAt", "tilt_at", "Effects", "key rx:f32 ry:f32 glare:f32 gx:f32=0.5 gy:f32=0.5 l:layout body:body", {}, "A card tilted by the app.", []],
  ["Backdrop", "backdrop", "Effects", "key src:str l:layout body:body", {}, "A picture glass lies over.", []],
  ["Glass", "glass", "Effects", "key g:glass l:layout body:body", {}, "A glass panel.", []],
  ["Shader", "shader", "Effects", "key wgsl:str params:floats live:bool fallback:str=#888888 l:layout", {}, "A fragment shader in a box.", []],
  // ------------------------------------------------------------------------------------------------ App (what the desktop host does for the app)
  ["Save", "save", "App", "path:str text:str", {}, "Keeps text in a file (desktop).", []],
  ["Forget", "forget", "App", "path:str", {}, "Deletes a kept file once (desktop).", []],
  ["Watch", "watch", "App", "key path:str", { onChange: "file:text" }, "Reads a file on start and on ticks.", []],
  ["Exec", "exec", "App", "key args:strs", { onResult: "exec:ev" }, "Runs a program once (desktop).", []],
];

// cell.Ui methods that are not components (with the reason), for the parity check.
export const NOT_COMPONENTS = {
  style: "every element's `style` prop", class: "every element's `className` prop", use_theme: "the host's theme (light/dark follows the system)",
  finish: "the bridge calls it", quit: "`quit()` from \"cell\"", screen: "designer forms (ops), not TSX", every: "<Timer>", shortcut: "<Shortcut>",
  text: "<Text size color bold>", label: "<Text>", sparkline_in: "<Sparkline color>", flush_later: "internal", press_closes: "internal",
  event_of_press: "internal", event_of_edit: "internal", event_of_edit3: "internal", event_of_edit4: "internal", event_of_fx: "internal",
  pointer: "onPointer events", clip: "every element's `clip` prop", shadow: "every element's `shadow` prop", gradient: "every element's `gradient` prop",
  text_width: "a measuring helper (not a component)",
  now_ms: "JS Date.now()", prefs: "motion settings: JS `reduceMotion()`", motion_prefs: "motion settings", animate: "JS animation (requestAnimationFrame)",
  animating: "JS animation", spring: "JS animation", spring_v: "JS animation", spring_from: "JS animation", tween: "JS animation", fade: "JS animation",
  play: "JS animation", velocity: "JS animation", snap: "JS animation", target: "JS animation",
  all_keys: "designer forms' OnKey (every key as a shortcut); TSX binds keys with <Shortcut>",
  smooth: "a query (is the Smooth look on), not a component",
  // added by other work while the TSX bridge was written (uncommitted then); map them when they land:
  copy_text: "new (clipboard write); TSX: not mapped yet", use_look: "new (Smooth look switch); TSX: not mapped yet",
};

// TUI palette (celltui on batatui): not the cell.Ui hosts.
export const TUI_EXCEPTION = "The 53 TUI components are celltui (batatui terminal host), a separate API from cell.Ui; the TSX bridge drives cell.Ui (Linux GPU, web, Android). TSX on the terminal host is not done.";
