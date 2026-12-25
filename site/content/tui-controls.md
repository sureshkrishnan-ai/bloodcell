# Terminal controls

The terminal package (`bloodcell_tui`, namespace `celltui`) has its own controls for forms that run in a
terminal: the same kinds of controls as a desktop form, laid out on a character grid, with focus and Tab order,
the keyboard and the mouse, and a dark and a light theme. The pictures below are real forms, drawn by the
controls cell for cell (`tui/src/shots.blood`); [Terminal (TUI)](tui.html) explains how the terminal host works.

```blood
let ui = celltui.Form.new("Hello", 60, 16)
let _ = ui.add(celltui.Control { name: "name", kind: .Edit, x: 2, y: 2, w: 24, text2: "Your name" })
let _ = ui.add(celltui.Control { name: "ok", kind: .Button, x: 28, y: 2, w: 8, text: "OK", flags: celltui.F_DEFAULT })
```

## Inputs

Label, Edit (and a password Edit), NumberEdit, DateEdit, ComboBox, Slider, CheckBox, Switch, RadioGroup and
Buttons (the Default and Cancel buttons answer Enter and Esc).

<div class="shots2">
<figure class="shot"><img src="assets/shots/tui/inputs.webp" width="597" height="381" alt="A booking form in the terminal: fields, a number, a date, a drop-down, a slider, a check box, a switch, a radio group and two buttons, dark theme." loading="lazy"><figcaption>Inputs, dark theme.</figcaption></figure>
<figure class="shot"><img src="assets/shots/tui/inputs-light.webp" width="597" height="381" alt="The same booking form in the light theme." loading="lazy"><figcaption>The same form, light theme (<code>ui.set_theme("light")</code>).</figcaption></figure>
</div>

## Lists and tables

ListBox, Tree (folders that open and close) and DataGrid (a Table that sorts by a column; signed columns in
green and red).

<div class="shots2">
<figure class="shot"><img src="assets/shots/tui/lists.webp" width="597" height="381" alt="A list box, a tree and a sortable stock table in the terminal." loading="lazy"><figcaption>ListBox, Tree and DataGrid.</figcaption></figure>
<figure class="shot"><img src="assets/shots/tui/palette.webp" width="597" height="381" alt="The command palette over the lists form." loading="lazy"><figcaption>CommandPalette (Ctrl+P) over the same form.</figcaption></figure>
</div>

## Charts

Gauge, LineGauge, Sparkline, BarChart, Chart (lines in braille dots) and PieChart (here a donut).

<div class="shots2">
<figure class="shot"><img src="assets/shots/tui/charts.webp" width="597" height="381" alt="Gauges, a sparkline, a bar chart, a line chart and a donut chart in the terminal." loading="lazy"><figcaption>Charts.</figcaption></figure>
</div>

## Layout, navigation and status

MenuBar, Tabs with TabSheets, Panel, Collapsible, BigText, StatusDot, Spinner, AlarmBanner, KeyHelp and
StatusBar; ConfirmDialog over the form.

<div class="shots2">
<figure class="shot"><img src="assets/shots/tui/layout.webp" width="597" height="381" alt="A menu bar, tabs with big text, a status panel, a collapsible, an alarm banner, key help and a status bar." loading="lazy"><figcaption>Layout and status.</figcaption></figure>
<figure class="shot"><img src="assets/shots/tui/dialog.webp" width="597" height="381" alt="A confirm dialog over the same form." loading="lazy"><figcaption>ConfirmDialog.</figcaption></figure>
</div>

## Text, dates and more

Markdown, MessageList, Log (levels in colour), QrCode, Calendar, Canvas (braille) and Terminal.

<div class="shots2">
<figure class="shot"><img src="assets/shots/tui/text.webp" width="597" height="381" alt="Markdown, a message list, a log and a QR code in the terminal." loading="lazy"><figcaption>Markdown, MessageList, Log, QrCode.</figcaption></figure>
<figure class="shot"><img src="assets/shots/tui/dates.webp" width="597" height="381" alt="A month calendar, a canvas and a terminal pane." loading="lazy"><figcaption>Calendar, Canvas, Terminal.</figcaption></figure>
</div>

## Every control

| Group | Controls |
| --- | --- |
| Text and input | Label, Edit, Memo, MaskedEdit, NumberEdit, DateEdit, CheckBox, Switch, RadioGroup, ComboBox, Slider, Link, Button |
| Lists and data | ListBox, Table, DataGrid, Tree, MessageList, FilePicker, Log |
| Layout | Tabs, TabSheet, Panel, ScrollBox, SplitPane, Collapsible, Scrollbar |
| Menus and bars | MenuBar, PopupMenu, StatusBar, KeyHelp, Shortcuts, CommandPalette |
| Charts | Gauge, LineGauge, Sparkline, BarChart, Chart, PieChart, Canvas |
| Status | Spinner, StatusDot, AlarmBanner, Toast, BigText |
| Dialogs | ConfirmDialog, InputDialog |
| Other | Calendar, Markdown, QrCode, Image, Terminal, Timer |

The fields each control reads are in `tui/README.md`. Terminal widgets from batatui (MIT), a Blood port of
Ratatui.
