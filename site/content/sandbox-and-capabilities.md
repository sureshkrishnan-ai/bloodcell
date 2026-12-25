# Sandbox and capabilities

Bloodcell uses Blood's capabilities: what a program may touch is part of its package and of each function's type,
checked when it compiles.

## Package capabilities

```blood
Package {
    name: "notes"
    caps: [.Fs]
    ...
}
```

| Capability | Lets the app |
|---|---|
| `.Fs` | read and write files (`cell.run` reads pictures, so every windowed app has it) |
| `.Net` | open network connections ([Networking](networking.html)) |
| `.Process` | start other programs |
| `.Env` | read environment variables |
| `.Clock`, `.Random` | read the time, get random numbers |
| `.Stdio`, `.Tty` | the terminal |
| `.Db` | Blood's database packages |
| `.Ffi`, `.Unsafe` | C calls and unsafe code (only in the package's own code) |

A dependency gets only what its `Dep { caps: [...] }` lists, and a package further down needs a `Grant`. So adding a
component package cannot give it the network unless you say so ([Packages](packages.html)).

## Services in function types

Functions say what they use with `needs`, and `main` provides it:

```blood
pub fn main() -> u8 {
    provide { std.sys.SystemFs } { provide { ui.WindowHost } { cell.run("Notes", 480.0, 640.0, Notes {}) } }
}
```

`cell.run` needs `ui.WindowHost` (a window) and `std.sys.Fs` (pictures). A test can provide a fake file system
instead, and a function without `needs` provably does no I/O.

## Per platform

| Target | On top of Blood's capabilities |
|---|---|
| Android | the APK's manifest (no extra permissions are asked: no network, camera or location) |
| Web | the browser's sandbox; no file system |
| Linux, Windows, macOS | the user's own rights |

## TSX apps

The TSX runtime offers `Storage` and `Clipboard` and no file, process or network API, so a TSX bundle can do only
what the runtime gives it. The Blood program that runs it has the package's capabilities.

## Not yet

- Capabilities a TSX bundle declares and the host grants (network hosts, clipboard, notifications, ...).
- Android permissions asked at run time.
- Limits for a running app (memory, time) enforced by the host.
