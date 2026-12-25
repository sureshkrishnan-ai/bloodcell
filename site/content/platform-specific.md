# Platform-specific code

Most apps need none: layout, components and events are the same on every host. When something must differ, decide
by the screen's size first and the platform second.

## By size

`ui.w` and `ui.h` are the size the screen is laid out for. The Gallery shows a sidebar from 700 points and pushed
pages below; [`sidebar_layout`](c-sidebar-layout.html) turns into a drawer under 600 points.
See [Device and environment](device-and-environment.html).

## By platform, in Blood

`std.os.target()` tells which OS the program was built for. The compiler folds the `match`, so code for other
platforms is left out of the binary.

```blood
fn os_name() -> str {
    match std.os.target() {
        .Linux => "Linux or Android"
        .MacOs => "macOS"
        .Windows => "Windows"
        .Wasm => "the web"
    }
}
```

Android builds are Linux builds for Blood: tell them apart by the screen (or by the generated Android entry point,
which only Android builds include).

## Functions only one platform has

C functions take `@target(os = "...")`, so a call that exists only on Linux is checked and linked only there
([Native code](native-code.html)):

```blood
pub shareable extern service Js {
    @target(os = "linux")
    priv fn eval_raw(src: [u8], mut out: [u8], mut failed: i32) -> i32 = "blood_cell_js_eval";
}
```

## In TSX

```tsx
import { platform } from "nsh";
const pad = platform.select({ linux: 12, android: 16, default: 12 });
if (platform.mobile) { /* phone layout */ }
```

`platform.os` is `"linux"` today (the only TSX host); `formFactor` comes from `CELL_FORMFACTOR`.

## Platform modules

| Module | Has |
|---|---|
| `nsh/desktop` | `Window`, `Menu` (the in-window menu bar) |
| `nsh/mobile` | `BackHandler` (does nothing yet) |

## Not yet

- Platform prefixes on utility classes (`android:p-4`).
- A Blood helper that says "Android" without the screen-size guess.
