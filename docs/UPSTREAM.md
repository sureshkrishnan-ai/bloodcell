# Gaps and issues found in Blood

Things to report to or fix in [Blood](https://github.com/anomalyco/blood). Each one needs a check against Blood's
latest source before it is filed. Found with Blood 0.0.19 on Debian 13, x86-64.

| # | What | Where | Status |
|---|---|---|---|
| 1 | Pinned (`.Blood` / `.Git`) packages are compiled with `-fno-gnu-inline-asm`, but the official `ui` package's Linux C files use one inline-asm line (`UI_LINUX_DEP_LIB`, a `.deplibs` section) to name the libraries to link. `blood build` of any app using `ui` fails: "GNU-style inline assembly is disabled". | `pkg/ui/linux/ui_linux.h`, native probe flags | Not filed. Check on latest `dev` first |
| 2 | Debian 13 makes `/usr/include/x86_64-linux-gnu/asm/*` symlinks into `/usr/lib/linux/uapi`; 0.0.19 refuses them as "outside package root". | header sandbox | Already fixed in Blood's source (allows `/usr/lib/linux/uapi`); needs a release |
| 3 | GTK 4 needs `glibconfig.h` and `graphene-config.h` from `/usr/lib/<triple>/…/include`. A package may only use include paths inside itself or `-I` under `/usr/include`, so native packages must copy these two headers. A `pkg-config`-style `Link { pkg_config: ["gtk4"] }` would avoid that. | `Ffi` / `Link` rules | Idea; discuss first |
| 4 | Linux x86-64 release binaries need AVX2 (x86-64-v3); there is no generic-CPU release of the compiler itself (`BLOOD_CPU=generic` covers only the programs it builds). Older Xeons run it only under `qemu-x86_64 -cpu max`. | releases | Ask whether a v2 build is welcome |
| 5 | `blood lsp` has no completion yet (hover, definition, symbols and folding work). | `compiler/lsp` | Known? Check issues |
| 6 | `ui.run`'s `draw`/`on` callbacks may call an app's own extern service but not std `Fs` / `Stdio` ("a block that uses ... ambient services is passed to a function whose body cannot be expanded here"). Apps that save files or log from `on` need a C detour. | `ui.run` / effects | Report |
| 7 | Images need `Window.upload_image`, but `ui.run` hides the window: an app on `ui.run` cannot show images it makes at run time (e.g. SVG icons rendered with `pkg/svg`). | `pkg/ui` | Ask for an upload command (`cmds`) or a hook |
| 8 | Contribution idea: a `quickjs` package (QuickJS-ng, MIT) with the small C glue in native/quickjs/cell_quickjs.c (modules, calls, results), like Blood's `sqlite` / `pty` packages. | new package | Offer once it has tests |
