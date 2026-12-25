// The Bloodcell component gallery in TSX: every component, each with a working demo, in the groups of the Blood
// gallery. Each TSX element is the Blood component (the cell.Ui call), drawn by the host the Blood apps use.
import {
  mount, useState, colorScheme, type Child,
  Column, Row, Card, Scroll, TapRow, TapColumn, Spacer, Grid, Split, Resizable, ResizableRows, SidebarLayout, Expander,
  NavStack, Hero, ContentCard, Dock, Dragger, Text, Caption, Title, Button, PrimaryButton, ToggleButton, Divider, Badge,
  Image, Icon, Link, Avatar, Chip, Timer, Shortcut, ListBox, Tabs, Menu, Breadcrumb, Accordion, Toolbar, NavBar, Combobox,
  ListView, DragList, VirtualList, TextField, NumberField, Checkbox, Radio, Switch, Slider, Segmented, Select, TextArea,
  PasswordField, SearchField, Rating, ToggleGroup, ColorPicker, OtpField, EmojiPicker, Checkbox3, RangeSlider, TagInput,
  ShortcutInput, CodeEditor, RichEditor, Calendar, DatePicker, TimeField, DateRange, Table, Tree, BarChart, Pagination,
  LineChart, DonutChart, Stat, Timeline, DiffView, Markdown, DataTable, TreeTable, AreaChart, ScatterChart, PieChart,
  MultiBarChart, Sparkline, Canvas, Terminal, ProgressBar, Alert, Steps, Spinner, Toast, Tooltip, Dialog, Popover, Sheet,
  CommandPalette, EmptyState, Skeleton, Kbd, AvatarGroup, BusyBar, StatusBadge, HoverCard, Carousel, WebView, Video,
  TitleBar, MenuBar, ContextMenu, SplitButton, PointerArea, At, Dot, Blob, Ripple, Tilt, TiltAt, Backdrop, Glass, Shader,
  Save, Forget, Watch, Exec,
} from "cell";

const PAGES = ["Basic", "Lists", "Inputs", "Dates", "Data", "Feedback", "Media", "Layout", "Menus", "Effects", "App"];

/** One component's section: its name, a line about it, the live demo. */
function Demo(p: { name: string; about: string; wide?: boolean; children?: Child }) {
  return (
    <Column gap={6}>
      <Text size={15} bold>{p.name}</Text>
      <Caption>{p.about}</Caption>
      <Column gap={8} padding={14} radius={10} align={p.wide ? "" : "start"} bg={colorScheme() === "dark" ? "#2a2a2d" : "#f5f5f7"}>{p.children}</Column>
    </Column>
  );
}

function Basic() {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  const [chip, setChip] = useState(true);
  const [ticks, setTicks] = useState(0);
  return (
    <Column gap={18}>
      <Demo name="Text, Caption, Title" about="<Text>, <Text size color bold>, <Caption>, <Title>">
        <Title>Title</Title><Text>Plain text</Text><Text size={18} color="#0066cc" bold>Sized, coloured, bold</Text><Caption>A caption</Caption>
      </Demo>
      <Demo name="Button, PrimaryButton" about="onPress">
        <Row gap={8}><Button onPress={() => setN(n + 1)}>Pressed {n}</Button><PrimaryButton onPress={() => setN(0)}>Reset</PrimaryButton></Row>
      </Demo>
      <Demo name="ToggleButton" about="checked, onChange(on)"><ToggleButton checked={on} onChange={setOn}>{on ? "On" : "Off"}</ToggleButton></Demo>
      <Demo wide name="Divider, Badge" about="a line; a pill"><Row gap={8}><Badge>New</Badge><Badge>{String(n)}</Badge></Row><Divider /></Demo>
      <Demo name="Image" about="src (a file or asset:/name), width, height, fit"><Image src="cell:star" width={64} height={48} fit="contain" /></Demo>
      <Demo name="Icon" about="built-in icons"><Row gap={10}>{["cell:star", "cell:search", "cell:calendar", "cell:clock", "cell:user", "cell:folder"].map((s) => <Icon src={s} size={22} />)}</Row></Demo>
      <Demo name="Link" about="onPress"><Link onPress={() => setN(n + 10)}>Add ten</Link></Demo>
      <Demo name="Avatar" about="initials"><Row gap={8}><Avatar name="Ada Lovelace" /><Avatar name="Alan Turing" size={32} /></Row></Demo>
      <Demo name="Chip" about="checked, onChange"><Chip checked={chip} onChange={setChip}>Vegan</Chip></Demo>
      <Demo name="Timer" about="onTick every ms"><Timer ms={1000} onTick={() => setTicks(ticks + 1)} /><Text>{`${ticks} s since this page opened`}</Text></Demo>
      <Demo name="Shortcut" about="combo, onPress: press Ctrl+K"><Shortcut id="add" combo="mod+k" onPress={() => setN(n + 100)} /><Kbd>Ctrl</Kbd></Demo>
    </Column>
  );
}

const FRUIT = ["Apple", "Banana", "Cherry", "Damson", "Elderberry"];
function Lists() {
  const [sel, setSel] = useState(1);
  const [tab, setTab] = useState(0);
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(0);
  const [combo, setCombo] = useState("");
  const [rows, setRows] = useState(["Write the report", "Call the bank", "Water the plants", "Book the train"]);
  return (
    <Column gap={18}>
      <Demo wide name="ListBox" about="items, selected, onSelect"><ListBox items={FRUIT} selected={sel} onSelect={setSel} height={120} /><Caption>{FRUIT[sel] ?? ""}</Caption></Demo>
      <Demo wide name="Tabs" about="items, selected, onSelect"><Tabs items={["Day", "Week", "Month"]} selected={tab} onSelect={setTab} /></Demo>
      <Demo wide name="Menu" about="a menu button"><Menu caption="Actions" items={["Open", "Rename", "Delete"]} onSelect={(i) => setMsg(`menu ${i}`)} /></Demo>
      <Demo wide name="Breadcrumb" about="onSelect"><Breadcrumb items={["Home", "Documents", "Reports"]} onSelect={(i) => setMsg(`crumb ${i}`)} /></Demo>
      <Demo wide name="Accordion" about="items [title, text], open"><Accordion items={[["Shipping", "Two to four days."], ["Returns", "Within thirty days."]]} open={open} onSelect={(i) => setOpen(open === i ? -1 : i)} /></Demo>
      <Demo wide name="Toolbar" about="cell:icon:Label items"><Toolbar items={["cell:plus:New", "cell:folder:Open", "|", "cell:search"]} onSelect={(i) => setMsg(`tool ${i}`)} /></Demo>
      <Demo wide name="NavBar" about="back, actions"><NavBar title="Inbox" back="Mail" actions={["cell:search", "cell:more"]} onSelect={(i) => setMsg(`nav ${i}`)} /></Demo>
      <Demo wide name="Combobox" about="suggestions"><Combobox value={combo} items={FRUIT} placeholder="Fruit" onChange={setCombo} onSelect={(i) => setCombo(FRUIT[i])} /></Demo>
      <Demo wide name="ListView" about="rows [lead, title, subtitle, value]"><ListView items={[["#Today"], ["cell:clock", "Stand-up", "Room 2", "09:30"], ["@Ada Lovelace", "Lunch", "", "12:00"]]} onSelect={(i) => setMsg(`row ${i}`)} /></Demo>
      <Demo wide name="DragList" about="drag rows into order; onDrop">
        <DragList items={rows} target="Done" onDrop={(e) => {
          const from = e.index; const r = [...rows]; const [x] = r.splice(from, 1);
          if (e.text !== "target") r.splice(Math.min(Number(e.text) > from ? Number(e.text) - 1 : Number(e.text), r.length), 0, x);
          setRows(r);
        }} />
      </Demo>
      <Demo wide name="VirtualList" about="100 000 rows; renderRow(i) only for the rows on screen">
        <VirtualList count={100000} rowHeight={30} height={180} renderRow={(i) => <Row gap={8}><Text>{`Order ${i + 1}`}</Text><Spacer /><Caption>{`$${(i * 7) % 300}.00`}</Caption></Row>} />
      </Demo>
      <Caption>{msg}</Caption>
    </Column>
  );
}

function Inputs() {
  const [name, setName] = useState("");
  const [num, setNum] = useState(3);
  const [c1, setC1] = useState(true);
  const [radio, setRadio] = useState(0);
  const [sw, setSw] = useState(false);
  const [vol, setVol] = useState(0.4);
  const [seg, setSeg] = useState(1);
  const [pick, setPick] = useState(0);
  const [stars, setStars] = useState(3);
  const [tg, setTg] = useState([0, 2]);
  const [colour, setColour] = useState("#0066cc");
  const [c3, setC3] = useState(2);
  const [range, setRange] = useState("20..60");
  const [tags, setTags] = useState(["blood", "tsx"]);
  const [draft, setDraft] = useState("");
  const [code, setCode] = useState("fn main() -> u8 {\n    0\n}");
  const [emojiCat, setEmojiCat] = useState(0);
  const [emojiQ, setEmojiQ] = useState("");
  const [emoji, setEmoji] = useState("");
  const [lo, hi] = range.split("..").map(Number);
  return (
    <Column gap={18}>
      <Demo wide name="TextField" about="value, placeholder, onChange"><TextField value={name} placeholder="Your name" onChange={setName} /><Text>{name ? `Hello, ${name}` : "Type a name"}</Text></Demo>
      <Demo name="NumberField" about="step, onChange(number)"><NumberField value={num} step={1} onChange={setNum} /></Demo>
      <Demo name="Checkbox, Radio, Switch" about="checked, onChange / onPress">
        <Checkbox checked={c1} onChange={setC1}>Send receipts</Checkbox>
        <Row gap={14}>{["Small", "Medium", "Large"].map((s, i) => <Radio checked={radio === i} onPress={() => setRadio(i)}>{s}</Radio>)}</Row>
        <Switch checked={sw} onChange={setSw}>Wi-Fi</Switch>
      </Demo>
      <Demo wide name="Slider" about="value, min, max, onChange"><Slider value={vol} min={0} max={1} onChange={setVol} /><Caption>{`${Math.round(vol * 100)}%`}</Caption></Demo>
      <Demo name="Segmented, Select" about="onSelect(index)">
        <Segmented items={["List", "Grid", "Columns"]} selected={seg} onSelect={setSeg} />
        <Select items={FRUIT} selected={pick} onSelect={setPick} />
      </Demo>
      <Demo wide name="TextArea, PasswordField, SearchField" about="onChange">
        <TextArea placeholder="Notes" height={70} /><PasswordField /><SearchField />
      </Demo>
      <Demo name="Rating" about="onChange(stars)"><Rating value={stars} onChange={setStars} /></Demo>
      <Demo name="ToggleGroup" about="selected indices, onToggle(index)"><ToggleGroup items={["Bold", "Italic", "Underline"]} selected={tg} onToggle={(i) => setTg(tg.includes(i) ? tg.filter((x) => x !== i) : [...tg, i])} /></Demo>
      <Demo name="ColorPicker" about="onChange(#rrggbb)"><ColorPicker value={colour} onChange={setColour} /></Demo>
      <Demo name="OtpField" about="length"><OtpField length={6} /></Demo>
      <Demo wide name="EmojiPicker" about="onCategory, onSearch, onPick">
        <EmojiPicker category={emojiCat} query={emojiQ} onCategory={setEmojiCat} onSearch={setEmojiQ} onPick={setEmoji} height={200} /><Text>{emoji ? `Picked ${emoji}` : ""}</Text>
      </Demo>
      <Demo name="Checkbox3" about="0 off, 1 on, 2 mixed"><Checkbox3 state={c3} onPress={() => setC3((c3 + 1) % 3)}>Select all</Checkbox3></Demo>
      <Demo wide name="RangeSlider" about="onChange(lo..hi)"><RangeSlider low={lo} high={hi} min={0} max={100} onChange={setRange} /><Caption>{range}</Caption></Demo>
      <Demo name="TagInput" about="onDraft, onAdd, onRemove">
        <TagInput tags={tags as any} draft={draft} placeholder="Add a tag" onDraft={(t) => { if (t.endsWith(",")) { setTags([...tags, t.slice(0, -1)]); setDraft(""); } else setDraft(t); }}
          onAdd={() => { if (draft) { setTags([...tags, draft]); setDraft(""); } }} onRemove={(i) => setTags(tags.filter((_, k) => k !== i))} />
      </Demo>
      <Demo name="ShortcutInput" about="records a key combination"><ShortcutInput /></Demo>
      <Demo wide name="CodeEditor" about="lang, onChange"><CodeEditor value={code} lang="blood" height={110} onChange={setCode} /></Demo>
      <Demo wide name="RichEditor" about="markdown with buttons and preview"><RichEditor value={"# Notes\nSome **bold** text"} height={150} /></Demo>
    </Column>
  );
}

function Dates() {
  const [day, setDay] = useState("2026-12-25");
  const [time, setTime] = useState("09:30");
  const [range, setRange] = useState("2026-12-03..2026-12-09");
  return (
    <Column gap={18}>
      <Demo name="Calendar" about="value, onChange"><Calendar value={day} onChange={setDay} /><Caption>{day}</Caption></Demo>
      <Demo name="DatePicker" about="a field that opens a calendar"><DatePicker value={day} onChange={setDay} /></Demo>
      <Demo name="TimeField" about="HH:MM"><TimeField value={time} onChange={setTime} /></Demo>
      <Demo name="DateRange" about="a range"><DateRange value={range} onChange={setRange} /><Caption>{range}</Caption></Demo>
    </Column>
  );
}

const PEOPLE = [["Ada", "London", 36], ["Grace", "New York", 85], ["Linus", "Helsinki", 56], ["Margaret", "Boston", 88], ["Alan", "Manchester", 41]];
function Data() {
  const [row, setRow] = useState(-1);
  const [sort, setSort] = useState(-1);
  const [desc, setDesc] = useState(false);
  const [checked, setChecked] = useState("");
  const [page, setPage] = useState(0);
  const [term, setTerm] = useState("$ echo hello\nhello");
  const [input, setInput] = useState("");
  const [tap, setTap] = useState("");
  const rows = sort < 0 ? PEOPLE : [...PEOPLE].sort((a, b) => (a[sort] < b[sort] ? -1 : a[sort] > b[sort] ? 1 : 0) * (desc ? -1 : 1));
  return (
    <Column gap={18}>
      <Demo wide name="Table" about="columns, rows, onSelect"><Table columns={["Name", "City", "Age"]} rows={PEOPLE as any} selected={row} onSelect={setRow} height={150} /></Demo>
      <Demo wide name="DataTable" about="sorting, checks, selection">
        <DataTable columns={["Name:2", "City:2", "Age"]} rows={rows as any} sort={sort} desc={desc} checks checked={checked} height={180}
          onSort={(e) => { setSort(e.index); setDesc(e.text === "desc"); }} onCheck={setChecked} onSelect={setRow} />
      </Demo>
      <Demo wide name="Tree, TreeTable" about="two spaces a level">
        <Tree items={["Documents", "  Reports", "    2026.pdf", "  Letters", "Pictures"]} height={120} />
        <TreeTable columns={["Name", "Size"]} items={["src\t", "  main.blood\t4 KB", "  ui.blood\t12 KB", "README.md\t2 KB"]} height={120} />
      </Demo>
      <Demo wide name="Pagination" about="pages, current, onChange"><Pagination pages={8} current={page} onChange={setPage} /></Demo>
      <Demo wide name="Charts" about="bar, line, area, donut, pie, scatter, multi-bar, sparkline">
        <BarChart values={[4, 7, 3, 9, 5]} labels={["Mon", "Tue", "Wed", "Thu", "Fri"]} height={120} />
        <LineChart series={[[3, 5, 4, 8, 7, 9], [1, 2, 4, 3, 5, 6]]} labels={["J", "F", "M", "A", "M", "J"]} height={120} />
        <AreaChart series={[[2, 4, 3, 6, 5, 8]]} labels={["1", "2", "3", "4", "5", "6"]} height={110} />
        <Row gap={20}><DonutChart values={[50, 30, 20]} labels={["Rent", "Food", "Other"]} size={120} /><PieChart values={[40, 35, 25]} labels={["A", "B", "C"]} size={120} /></Row>
        <ScatterChart series={[[[1, 2], [2, 3], [3, 5], [4, 4]], [[1, 4], [2, 1], [3, 2]]]} names={["One", "Two"]} height={120} />
        <MultiBarChart series={[[3, 5, 2], [4, 2, 6]]} labels={["Q1", "Q2", "Q3"]} names={["2025", "2026"]} height={120} />
        <Row gap={16}><Sparkline values={[3, 4, 2, 6, 5, 8, 7]} /><Sparkline values={[8, 6, 7, 4, 5, 2]} color="#d70015" /></Row>
      </Demo>
      <Demo wide name="Stat, Timeline" about="a number at a glance; events">
        <Row gap={24}><Stat caption="Revenue" value="$12,400" change="+12%" /><Stat caption="Churn" value="2.1%" change="−3%" /></Row>
        <Timeline items={[["09:00", "Opened"], ["11:30", "Packed"], ["15:10", "Shipped"]]} />
      </Demo>
      <Demo wide name="DiffView, Markdown" about="texts compared; markdown">
        <DiffView before={"one\ntwo\nthree"} after={"one\n2\nthree\nfour"} height={110} />
        <Markdown>{"## Markdown\n- lists\n- **bold** and *italic*\n\n> quotes"}</Markdown>
      </Demo>
      <Demo wide name="Canvas" about="paint ops; onTap">
        <Canvas width={260} height={120} paint={[["fill_rect", 0, 0, 260, 120, "#e3eefa"], ["line", 10, 110, 250, 10, "#0066cc", 3], ["fill_circle", 130, 60, 24, "#c45500"], ["text", 12, 8, "Canvas", "#1d1d1f", 14]]} onTap={setTap} />
        <Caption>{tap ? `tapped at ${tap}` : "tap it"}</Caption>
      </Demo>
      <Demo wide name="Terminal" about="onInput, onSubmit">
        <Terminal output={term} input={input} height={120} onInput={setInput} onSubmit={(cmd) => { setTerm(`${term}\n$ ${cmd}\n${cmd.toUpperCase()}`); setInput(""); }} />
      </Demo>
    </Column>
  );
}

function Feedback() {
  const [dialog, setDialog] = useState(false);
  const [pop, setPop] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [palette, setPalette] = useState(false);
  const [q, setQ] = useState("");
  const [toast, setToast] = useState(false);
  const [phase, setPhase] = useState(0);
  const [step, setStep] = useState(1);
  return (
    <Column gap={18}>
      <Demo name="ProgressBar, BusyBar, Spinner" about="value 0..1; phase; busy">
        <ProgressBar value={0.62} /><Timer ms={60} onTick={() => setPhase(phase + 1)} /><BusyBar phase={phase} /><Spinner />
      </Demo>
      <Demo name="Alert, StatusBadge" about="info, success, warning, error">
        <Alert kind="success" title="Saved">Your changes are kept.</Alert>
        <Row gap={8}>{["info", "success", "warning", "error", "neutral"].map((k) => <StatusBadge kind={k}>{k}</StatusBadge>)}</Row>
      </Demo>
      <Demo name="Steps" about="current, onSelect"><Steps items={["Cart", "Address", "Payment", "Done"]} current={step} onSelect={setStep} /></Demo>
      <Demo name="Dialog, Popover, Sheet, CommandPalette, Toast" about="open + their events">
        <Row gap={8}>
          <Button onPress={() => setDialog(true)}>Dialog</Button><Button onPress={() => setPop(!pop)}>Popover</Button>
          <Button onPress={() => setSheet(true)}>Sheet</Button><Button onPress={() => setPalette(true)}>Palette</Button>
          <Button onPress={() => { setToast(true); setTimeout(() => setToast(false), 2000); }}>Toast</Button>
        </Row>
        <Popover open={pop} title="Popover" text="A card next to what opened it." onClose={() => setPop(false)} />
      </Demo>
      <Demo name="Tooltip, HoverCard" about="hover the first child">
        <Row gap={16}>
          <Tooltip text="A tooltip"><Button>Hover me</Button></Tooltip>
          <HoverCard><Link>@ada</Link><Column gap={4}><Text bold>Ada Lovelace</Text><Caption>First programmer</Caption></Column></HoverCard>
        </Row>
      </Demo>
      <Demo name="EmptyState, Skeleton, Kbd, AvatarGroup" about="placeholders">
        <EmptyState icon="cell:folder" title="No files" text="Files you add show here." button="Add a file" onPress={() => setToast(true)} />
        <Skeleton lines={3} /><Row gap={4}><Kbd>Ctrl</Kbd><Kbd>K</Kbd></Row>
        <AvatarGroup names={["Ada Lovelace", "Alan Turing", "Grace Hopper", "Linus Torvalds", "Margaret Hamilton"]} limit={3} />
      </Demo>
      <Dialog open={dialog} title="Delete the file?" message="This cannot be undone." buttons={["Cancel", "Delete"]} onSelect={() => setDialog(false)} />
      <Sheet open={sheet} title="Share" text="Send the link to someone." buttons={["Cancel", "Copy link"]} onSelect={() => setSheet(false)} />
      <CommandPalette open={palette} query={q} items={["New file", "Open file", "Save", "Settings"]} onQuery={setQ} onSelect={() => setPalette(false)} onClose={() => setPalette(false)} />
      <Toast shown={toast}>Done</Toast>
    </Column>
  );
}

function Media() {
  const [i, setI] = useState(0);
  return (
    <Column gap={18}>
      <Demo wide name="Carousel" about="index, onChange"><Carousel items={["cell:star", "cell:user", "cell:folder"]} index={i} onChange={setI} height={120} /></Demo>
      <Demo wide name="WebView" about="a web page (Android: a web view; Linux shows the address)"><WebView url="https://example.org" height={80} /></Demo>
      <Demo wide name="Video" about="a player (Android); Linux shows the name"><Video src="asset:/intro.mp4" height={80} /></Demo>
    </Column>
  );
}

function Layout() {
  const [ratio, setRatio] = useState(0.4);
  const [ratio2, setRatio2] = useState(0.5);
  const [open, setOpen] = useState(true);
  const [depth, setDepth] = useState(2);
  const [dock, setDock] = useState("*Files,Search|*Editor");
  const [drag, setDrag] = useState("");
  const [presses, setPresses] = useState(0);
  return (
    <Column gap={18}>
      <Demo wide name="Column, Row, Card, Grid, Spacer" about="gap, padding, align, justify, bg, radius, grow">
        <Row gap={8} align="center"><Badge>left</Badge><Spacer /><Badge>right</Badge></Row>
        <Grid columns={3} gap={8}>{[1, 2, 3, 4, 5].map((k) => <Card><Text>{`Cell ${k}`}</Text></Card>)}</Grid>
      </Demo>
      <Demo wide name="TapRow, TapColumn" about="pressed as one"><TapRow gap={8} padding={8} radius={8} onPress={() => setPresses(presses + 1)}><Icon src="cell:info" /><Text>{`Pressed ${presses}`}</Text></TapRow></Demo>
      <Demo wide name="Scroll" about="height"><Scroll height={80} gap={4}>{Array.from({ length: 12 }, (_, k) => <Text>{`Line ${k + 1}`}</Text>)}</Scroll></Demo>
      <Demo wide name="Split, Resizable, ResizableRows" about="two panes; drag the handle">
        <Split ratio={0.3}><Card><Text>first</Text></Card><Card><Text>second</Text></Card></Split>
        <Resizable ratio={ratio} onChange={setRatio}><Text>{`${Math.round(ratio * 100)}%`}</Text><Text>the rest</Text></Resizable>
        <Column height={140}><ResizableRows ratio={ratio2} onChange={setRatio2}><Text>top</Text><Text>bottom</Text></ResizableRows></Column>
      </Demo>
      <Demo wide name="SidebarLayout" about="a drawer under 600 points"><Column height={140}><SidebarLayout width={150}><Column gap={6} padding={8}><Text>Inbox</Text><Text>Sent</Text></Column><Column padding={8}><Text>Messages</Text></Column></SidebarLayout></Column></Demo>
      <Demo wide name="Expander" about="open, onToggle"><Expander title="Details" open={open} onToggle={setOpen}><Text>Hidden until opened.</Text></Expander></Demo>
      <Demo wide name="NavStack" about="pages, depth, onBack"><NavStack pages={["Settings", "Network", "Wi-Fi"]} depth={depth} onBack={setDepth} /><Button onPress={() => setDepth(2)}>Go deeper</Button></Demo>
      <Demo wide name="Hero, ContentCard" about="banners and cards">
        <Hero title="Bloodcell" text="One toolkit, Blood and TSX." button="Start" onPress={() => setPresses(presses + 1)} />
        <ContentCard title="Trip to the coast" subtitle="3 days" text="Trains, a small hotel, walks." actions={["Details", "Book"]} />
      </Demo>
      <Demo wide name="Dock" about="drag tabs between groups; children slot=tab">
        <Dock layout={dock} height={160} onChange={setDock}>
          <Text slot="Files">The files</Text><Text slot="Search">Search here</Text><Text slot="Editor">The editor</Text>
        </Dock>
      </Demo>
      <Demo wide name="Dragger" about="onDrag"><Column height={90}><Dragger width={90} height={40} onDrag={setDrag}><Badge>Drag me</Badge></Dragger></Column><Caption>{drag}</Caption></Demo>
    </Column>
  );
}

function Menus() {
  const [msg, setMsg] = useState("");
  const [ctx, setCtx] = useState(false);
  return (
    <Column gap={18}>
      <Demo wide name="TitleBar" about="0 minimise, 1 maximise, 2 close"><TitleBar icon="cell:star" title="Gallery" onSelect={(i) => setMsg(`title bar ${i}`)} /></Demo>
      <Demo wide name="MenuBar" about="menus, two spaces a level"><MenuBar menus={["File", "  New\tCtrl+N", "  Open\tCtrl+O", "  -", "  Quit", "Edit", "  Copy", "  Paste"]} onSelect={(e) => setMsg(e.text)} /></Demo>
      <Demo wide name="ContextMenu" about="open, x, y"><Button onPress={() => setCtx(true)}>Open a context menu</Button><ContextMenu open={ctx} x={60} y={120} items={["Cut", "Copy", "Paste"]} onSelect={(e) => { setCtx(false); setMsg(e.text); }} /></Demo>
      <Demo wide name="SplitButton" about="onPress, onSelect"><SplitButton items={["Save as…", "Export"]} onPress={() => setMsg("save")} onSelect={(i) => setMsg(`split ${i}`)}>Save</SplitButton></Demo>
      <Caption>{msg}</Caption>
    </Column>
  );
}

function Effects() {
  const [p, setP] = useState("");
  const [n, setN] = useState(0);
  return (
    <Column gap={18}>
      <Demo wide name="PointerArea" about="hover, press, pan"><PointerArea mode="press" height={60} bg="#e3eefa" radius={8} onPointer={setP}><Caption>{p || "move or press here"}</Caption></PointerArea></Demo>
      <Demo wide name="At, Dot, Blob" about="placed shapes"><Column height={80}><Dot cx={30} cy={40} r={14} color="#0066cc" /><Blob x={70} y={20} width={80} height={40} radius={10} color="#1a7f3799" /><At x={170} y={25}><Badge>At</Badge></At></Column></Demo>
      <Demo wide name="Ripple" about="lights up where pressed"><Ripple bg="#0066cc" radius={10} padding={14} onPress={() => setN(n + 1)}><Text color="#ffffff">{`Ripple ${n}`}</Text></Ripple></Demo>
      <Demo wide name="Tilt, TiltAt" about="3D cards"><Row gap={16}><Tilt maxDeg={12} width={140} height={90} bg="#e3eefa" radius={12} padding={12}><Text>Tilt</Text></Tilt><TiltAt rx={8} ry={-12} glare={0.4} width={140} height={90} bg="#ececf0" radius={12} padding={12}><Text>TiltAt</Text></TiltAt></Row></Demo>
      <Demo wide name="Backdrop, Glass" about="frosted glass over a picture"><Backdrop id="bg" src="cell:star" height={110}><Glass backdrop="bg" padding={14} width={200}><Text>Glass</Text></Glass></Backdrop></Demo>
      <Demo wide name="Shader" about="WGSL, with a fallback colour"><Shader wgsl={"fn effect(p: vec2<f32>) -> vec4<f32> { return vec4<f32>(p.x / U.size.x, 0.4, 0.8, 1.0); }"} fallback="#3b9bff" height={70} /></Demo>
      <Demo wide name="shadow, gradient, clip (props of any element)" about="modifiers"><Column padding={16} radius={12} shadow={{ blur: 16, dy: 6, alpha: 0.25 }} gradient={{ from: "#0066cc", to: "#8944ab", vertical: false }}><Text color="#ffffff">Gradient card</Text></Column></Demo>
    </Column>
  );
}

function AppPage() {
  const [out, setOut] = useState("");
  const [file, setFile] = useState("");
  return (
    <Column gap={18}>
      <Demo name="Exec" about="runs a program once (desktop)"><Exec id="uname" args={["uname", "-sr"]} onResult={(e) => setOut(e.text.trim())} /><Text>{out ? `uname: ${out}` : "running uname…"}</Text></Demo>
      <Demo name="Watch" about="reads a file on start and on ticks"><Watch id="host" path="/etc/hostname" onChange={setFile} /><Text>{file ? "Read /etc/hostname" : "…"}</Text></Demo>
      <Demo name="Save, Forget" about="keeps text in a file / deletes it once"><Save path="/tmp/bloodcell-gallery-tsx.txt" text="kept by the TSX gallery" /><Forget path="/tmp/bloodcell-gallery-tsx-old.txt" /><Caption>Writes /tmp/bloodcell-gallery-tsx.txt</Caption></Demo>
    </Column>
  );
}

const SHOW: Record<string, () => any> = { Basic, Lists, Inputs, Dates, Data, Feedback, Media, Layout, Menus, Effects, App: AppPage };

function Gallery() {
  const [page, setPage] = useState(0);
  const dark = colorScheme() === "dark";
  const Page = SHOW[PAGES[page]];
  return (
    <Row grow>
      <Column width={190} padding={12} gap={2} bg={dark ? "#232325" : "#f5f5f7"}>
        <Text size={16} bold>Bloodcell TSX</Text>
        <Caption>127 components</Caption>
        <Text>{" "}</Text>
        {PAGES.map((p, i) => (
          <TapRow id={`page-${p}`} padding={8} radius={8} bg={i === page ? (dark ? "#313135" : "#e8e8ed") : ""} onPress={() => setPage(i)}>
            <Text color={i === page ? (dark ? "#3b9bff" : "#0066cc") : ""}>{p}</Text>
          </TapRow>
        ))}
        <Spacer />
      </Column>
      <Scroll grow padding={24} gap={12}>
        <Title>{PAGES[page]}</Title>
        <Page />
      </Scroll>
    </Row>
  );
}

mount(Gallery);
