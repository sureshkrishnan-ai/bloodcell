# Command line

Bloodcell has no command of its own yet; apps are built with Blood's `blood` command and a few scripts.
Bloodwork runs the same commands from its menus.

## Blood

| Command | Does |
|---|---|
| `blood new app` | a new package |
| `blood pkg add <name>` | prints the `Dep` to add a Blood package |
| `blood pkg lock` | writes `package.lock` (run in the workspace after changing deps) |
| `blood check` | type-checks the package |
| `blood build --release -o myapp` | builds the program (on Linux set `BLOOD_CC` if your C compiler needs a wrapper to find wgpu-native, see [Linux](linux.html)) |
| `blood run` | builds and runs |
| `blood test [file] [-k text]` | runs `test` blocks |
| `blood guide ui`, `blood guide ffi` | Blood's own short guides |

## Bloodcell scripts

| Script | Does |
|---|---|
| `tools/android/build-apk.sh` | a Blood app → Android APK ([Packaging](packaging.html)) |
| `tools/web/build-web.sh` | a Blood app → static web site |
| `tools/desktop/build-bundle.sh <app> <target>` | Windows or macOS bundle |
| `tools/build-tsx.sh <app dir>` | `App.tsx` → `app.js` with Bun |
| `cell-demos gpu <bundle.js> runtime "Title" W H` | runs a TSX bundle on Linux |
| `tools/perf/perf.py linux <binary>` / `android <apk> <id>` | size, start time, memory, idle CPU, tap time |
| `tools/site/cell_site site` | builds this documentation site |

## Not yet

- One `bloodcell` command: `init`, `run`, `dev` (reload on save), `test`, `package --target`, `publish`.
- Signing commands.
