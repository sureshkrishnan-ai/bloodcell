# Bloodcell

> Eight complete apps built with Bloodcell (a calendar, notes, tasks, weather, a stock tracker, a system monitor, settings and photos) run on Linux, Android and the web: see the [Apps gallery](apps.html).

**Bloodcell is a native app toolkit for the [Blood](https://blood-lang.org) language.** Write your app's logic in
Blood (or TSX), describe its screen with Bloodcell's components, and ship the same code to every platform:

| Platform | How it draws | Status |
|---|---|---|
| [Linux](linux.html) | GPU (Blood `ui` on wgpu) | works |
| [Windows](windows.html) | GPU (Direct3D 12) | builds, not yet run |
| [macOS](macos.html) | GPU (Metal) | builds, not yet run |
| [Web](web.html) | GPU in the browser (WebAssembly; WebGPU or Canvas 2D) | works: [the Gallery](gallery.html) runs in this site |
| [Android](android.html) | real Android views | works, tested on a phone |
| [iOS](ios.html) | GPU (Metal, Blood's `ui.ios`) | builds on a Mac with Xcode, not yet run |
| [Terminal](tui.html) | batatui widgets in any terminal, also over SSH | being built now |

See the [platform matrix](p-matrix.html) for every element on every platform.

```blood
impl cell.App for Counter {
    fn view(s: Self, mut ui: cell.Ui) {
        ui.col(cell.Layout { gap: 14.0, pad: 24.0 }) { mut ui =>
            ui.title("${s.count}")
            ui.row(cell.Layout { gap: 8.0 }) { mut ui =>
                ui.button("minus", "−")
                ui.primary("plus", "+")
            }
        }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.pressed("plus") { s.count = s.count + 1 }
        if e.pressed("minus") { s.count = s.count - 1 }
    }
}
```

## What you get

| | |
|---|---|
| **One layout, every platform** | The core lays the screen out once with React Native's flexbox rules; Linux, Windows, macOS, the web and Android show the same boxes (iOS through Blood's iOS surface, the terminal through batatui). |
| **Three ways to write an app** | Blood code (`cell.Ui`), TSX run by QuickJS, or forms drawn in the [Bloodwork](../bloodwork/index.html) designer. |
| **Small and fast** | A Linux app is about 1.5 MB plus the shared GPU library; an Android app's library is under 300 KB; a web app is about 1.4 MB of WebAssembly (500 KB compressed). |
| **Native where it counts** | Desktops and the web draw on the GPU with Blood's `ui`; Android places real Android views; the terminal will use batatui. |
| **Retained and diffed** | Describe the whole screen after each event; only what changed is applied. |

## Where to go next

- [Getting started](getting-started.html): install Blood and Bloodcell, run the examples.
- [Your first app](first-app.html): the counter above, line by line.
- [Architecture](architecture.html): how an app becomes pixels, Android views or terminal cells on each platform.
- [Screen operations](operations.html): the format every app speaks.
- [Components](components.html): every component, one page each.
- [API reference](api.html): `cell.App`, `cell.Ui`, `FormOps`, styles, the core.
- [Guides](guides.html): state, lists, forms, dialogs, theming, Android, TSX.
- [The Bloodwork docs](../bloodwork/index.html): the Blood IDE: draw forms (Visual Blood), write the handlers in Blood.

> Bloodcell is young and moves fast. Pages say **later** where a feature is planned but not there yet.
