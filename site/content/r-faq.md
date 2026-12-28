# FAQ

**Does my window reflow when I resize it?**
Yes, for Blood apps: the screen is written again at the new size. Designer forms keep their designed size.

**Why is part of my screen cut off?**
A column does not scroll by itself. Put the long part in `ui.scroll(cell.Layout { … }) { mut ui => … }`
([Scroll view](c-scroll.html)).

**Why does my text box lose what I type?**
`on` must store it: `if e.changed("name") { s.name = e.text.clone() }`. Fields show your state.

**How do I disable a button?**
`cell.Ui` has no disabled state. Ignore its press in `on`, or leave it out of the view. TSX base components take
`disabled`.

**How do I run code every second?**
Write `ui.every(1000)` in `view` and handle `e.ticked()` in `on` ([Shortcuts and timers](api-shortcuts-timers.html)).
Linux only for now. TSX apps have `setTimeout` and `setInterval`.

**Can I use keyboard shortcuts?**
Yes: `ui.shortcut("save", "mod+s")` gives `e.pressed("save")` on Linux. TSX apps bind them with `keymap`.

**Can a Blood app (cell.Ui) run on Android?**
Yes. The IDE's Project › Deploy › Android APK builds any package with an `impl cell.App` ([Building for
Android](g-android.html)). TSX apps on Android are later.

**Why does my picture not show?**
Start the app from its package folder (`asset:/` is read from `./assets`), check the file ends in `.png`, `.jpg`,
`.jpeg`, `.webp`, `.gif` or `.bmp`, and on Android build with `CELL_ASSETS`.

**Why are some colours not themed?**
Rating stars, alert kinds, the toast, the dims and the chart palette use fixed colours ([Known limits](r-limits.html)).

**Can I mix cell.Ui calls and my own operations?**
Not on one screen: `Ui.screen` replaces the whole screen. Use one or the other per screen.

**Why does a list item lose its first word?**
Items written `name:Text`, where `name` is lowercase letters, digits, `-` or `_` (an icon name), show `Text`. So
`"star:Favourites"` shows `Favourites`, while `"Note: buy milk"` stays whole. Avoid a lowercase word and a colon at
the start of a plain item (`"todo:buy milk"` shows `buy milk`).

**How many components can a screen have?**
There is no fixed limit; every component costs ids (1000 each), view time and diff time. Hundreds are fine.

**Do I need GTK?**
To build, yes: the `bloodcell` package compiles a small C part against GTK 4 headers. The GPU host does not use GTK to
draw.

**Which Blood version?**
Blood 0.0.25. On x86-64 the compiler needs AVX2, or runs under `qemu-x86_64 -cpu max`.
