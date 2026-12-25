# Getting started

## What you need

- **Blood 0.0.22** — the compiler and standard library ([blood-lang.org](https://blood-lang.org)). On x86-64 the
  compiler needs a CPU with AVX2 (on older CPUs it runs under `qemu-x86_64 -cpu max`).
- **A build machine running Linux** (the Blood toolchain and the scripts). From it you build for every platform:
  - **Linux:** Vulkan for the GPU host (any desktop; a headless box can use Mesa's software Vulkan, lavapipe).
  - **Windows / macOS:** `tools/desktop/build-bundle.sh` makes a bundle that is finished with `clang` on the
    target machine ([Windows](windows.html), [macOS](macos.html)); builds, not yet run.
  - **Web:** LLVM's `wasm-ld` ([Web](web.html)); the page runs in any browser with WebGPU or Canvas 2D.
  - **iOS:** `blood build --target ios-arm64` needs Xcode's iPhone SDK, so iOS apps are finished on a Mac ([iOS](ios.html)).
  - **Terminal:** batatui, Blood's terminal UI library ([Terminal](tui.html)).
- **GTK 4 development headers**: the `bloodcell` package compiles a small C part (QuickJS for TSX apps and an older
  GTK host) on every build, even for apps that use neither.
- For Android: the Android SDK (build-tools 35.0.1, platform 35), NDK 28 and a JDK 11 or newer.

## Get Bloodcell

Bloodcell is a Blood package named `bloodcell`; its namespace is `cell`. Put it next to your apps in one Blood workspace, since Blood path
dependencies resolve inside a workspace:

```
my-work/
  workspace.blood        Workspace { members: ["bloodcell", "apps/*"] }
  bloodcell/            the bloodcell package (namespace `cell`)
  apps/hello/            your app
```

In your app's `package.blood`:

```blood
Package {
    name: "hello"
    version: "0.1.0"
    entry: "hello.main"
    caps: [.Fs]
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "bloodcell", source: .Path { path: "../../bloodcell" }, allow_ffi: true }
    ]
}
```

Then once, in the workspace folder: `blood pkg lock`.

Blood has no imports: everything Bloodcell offers is written `cell.<name>` (`cell.run`, `cell.Ui`, `cell.Layout`),
and Blood's own UI package is `ui`.

## Run an example

```sh
cd bloodcell/examples/counter
blood build -o counter
./counter
```


<figure class="shot"><img src="assets/shots/platforms/linux-gallery.webp" width="1100" height="760" alt="examples/gallery running on Linux." loading="lazy"><figcaption><code>examples/gallery</code> running on Linux.</figcaption></figure>

## Next

[Your first app](first-app.html) walks through that counter. [Project layout](project-layout.html) shows the
files of an app, [Examples](examples.html) the sample apps.

Next: [Your first app](first-app.html), then the [Apps gallery](apps.html) for eight complete apps to read and build.
