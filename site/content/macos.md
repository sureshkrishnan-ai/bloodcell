# macOS

Status: **builds, not yet run on a Mac.** Blood compiles a Bloodcell app (with the core and Blood ui's Metal host)
to LLVM IR here; the bundle is finished on the Mac with clang.

## Build

```sh
sh tools/desktop/build-bundle.sh path/to/app macos-arm64      # or macos-x64
```

On the Mac: install the Xcode command line tools, then run `sh bootstrap.sh` in the bundle. It makes the program
beside the bundle; keep the `assets/` folder next to it.

## What to expect

The same GPU host as Linux: Blood ui opens a window drawn with Metal. Shortcuts use `mod` for Cmd.

## Not yet

- A `.app` bundle with an icon and `Info.plist`, code signing and notarisation.
- The system menu bar (TSX apps draw their menu bar in the window).
- Trying it on a Mac and measuring it.
- Frosted window backgrounds and other macOS looks.
