# Roadmap and gaps

Everything the documentation marks **Not yet**, in one place, with an honest status. Sizes: **S** under a day,
**M** a few days, **L** a week or more.

## Done in this round

| What | Where |
|---|---|
| Utility classes for Blood, TSX and FormOps (`class`, `className`, `Layout.cls`, `Ui.class`) | [Utility classes](tailwind.html) |
| `Ui.style(key, value)` on the component written last | [Styling](styling.html) |
| Pages for 30 components that had none (data table, charts, canvas, dock, terminal, ...) | [Components](components.html) |
| The docs' code compiled as `examples/docsnippets` | [Compatibility](compatibility.html) |

## Core and runtime

| Gap | Size | Status |
|---|---|---|
| Work off the UI thread: tasks whose result comes back as an event (network, big files) | L | planned; needed by wave 2 apps |
| Animation: transitions on style changes, springs run by the host (Blood's `motion` package exists) | L | planned |
| Transforms, gradients, per-corner radii, per-side borders | M | planned |
| Safe areas and right-to-left layout | M | planned |
| Scrolling from code, scroll-into-view, paging, pull to refresh | M | planned |
| Focus from code, Enter as an event in single-line fields, keyboard types | M | planned |
| Text shaping on the GPU host (Tamil, Devanagari, Arabic), custom fonts | L | planned; depends on Blood ui |
| Accessibility labels and roles; screen readers on the GPU host | L | planned; Android works through real views |
| Translations (`t()`), locale formats | M | planned |
| Multiple windows, native menu bar, tray, file dialogs on the desktop | M | Blood ui has `ui.app` / `ui.desktop`; not wired |
| Right and middle mouse buttons, pinch and pan gestures | M | needs Blood ui support |
| Chart colours from `cell.Ui` (the recipes take them; the calls pass none) | S | open |
| Title bar buttons that really minimise and maximise | S | needs a Blood ui window call |

## TSX

| Gap | Size | Status |
|---|---|---|
| TSX on Android (QuickJS in the APK) | M | planned (Bloodwork TSX step) |
| TSX on the web | M | planned |
| `fetch`, WebSocket | M | planned |
| A TSX app's `package.blood` read by the runner (title, size, caps) | S | decided; not built |
| Virtualised lists, NavStack, error boundaries, `resource` | M | planned |
| A TSX compiler of Bloodcell's own | L | later; Bun is used now |

## Platforms

| Gap | Size | Status |
|---|---|---|
| Run the Windows and macOS bundles on real machines and measure them | M | needs the machines |
| iOS bridge on Blood ui's iOS surface; first run on a device | L | needs a Mac with Xcode |
| Terminal host on batatui | L | in progress ([Terminal](tui.html)) |
| Web view and video on the GPU host (WebKitGTK/WebView2/WKWebView; libmpv; `<iframe>`/`<video>` on the web) | L | planned |
| Ticks and shortcuts on Android | S | open |
| The Android back button as an event | S | open |
| Embedding Bloodcell screens in Android, iOS and GTK apps | M | later |

## Tooling and delivery

| Gap | Size | Status |
|---|---|---|
| One `bloodcell` command (`init`, `run`, `dev`, `test`, `package`, `publish`) | M | planned |
| Rebuild-on-save dev loop with state kept | M | planned |
| Icons, release signing, `.aab`, `.deb`/AppImage/Flatpak, MSIX, signed `.app` | M | planned |
| Store publishing (Play, App Store, Microsoft Store, Flathub) | L | later |
| Signed packages, OTA updates, app updates, extensions | L | designed ([Updates and extensions](updates-and-extensions.html)) |
| UI test runner (taps and typing on a running app), `testID`, `--trace` | M | planned |
| MCP server (`docs`, live `preview`) | M | planned ([MCP](mcp.html)) |
| Native component registry for apps | M | planned |
| A Bloodcell component package registry | L | later |

## Gallery: what still differs from the reference gallery

Our Gallery (`examples/gallery`, Blood, live on the [Gallery](gallery.html) page) follows the reference gallery's
layout: a sidebar with search and groups on the desktop, a list that pushes pages on a phone, a Desktop/Phone
switch on the page. The differences left:

| Reference gallery has | Ours |
|---|---|
| Runs on iOS, Android, macOS, Windows, Linux and the web | Linux, Android and the web |
| Written in TSX | written in Blood (a TSX gallery is not planned; the TSX runtime is covered by `apps/`) |
| Demos for animations, gestures, keyboard handling, styles and Tailwind classes | not yet (animations and gestures wait for the features; a Styles and a Classes entry are S) |
| Chat, block and node editors, image viewer with zoom, physics, shaders | Shader shows "Coming soon"; the others are not planned for now |
| Notifications, sound, tray, windows, URL schemes, updater, storage, WebSockets, system info | not yet (the features are missing) |
| Web view and video working everywhere | Android only; "Coming soon" cards elsewhere |
| A hidden title bar with its own controls, custom fonts and sounds | the window's own title bar; host font; no sound |
| A benchmark page | measured separately ([Performance numbers](perf.html)) |

Networking is the gap the [Weather app](app-weather.html) works around today: its forecasts are simulated until requests off the UI thread land (see [Networking](networking.html)).
