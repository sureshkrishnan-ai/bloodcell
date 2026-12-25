# Packaging

What each target produces today, and how.

| Target | Command | You get | Status |
|---|---|---|---|
| Linux | `BLOOD_CPU=generic blood build --release -o myapp` | one program; ship `assets/` beside it | works |
| Android | `tools/android/build-apk.sh` with `CELL_APP_DIR`, `CELL_APP_ROOT`, `CELL_APP_ID`, `CELL_APP_LABEL`, `CELL_ASSETS`, `CELL_OUT` | a signed (debug key) `.apk`, arm64, about 100 KB for a small app | works |
| Web | `tools/web/build-web.sh` with `CELL_WEB_DIR`, `CELL_OUT`, `CELL_TITLE`, `CELL_ASSETS` | a static site: `index.html`, `surface.wasm`, Blood ui's JS | works |
| Windows | `tools/desktop/build-bundle.sh <app> windows-x64` | an IR bundle finished on Windows by `bootstrap.ps1` | builds; not yet run |
| macOS | `tools/desktop/build-bundle.sh <app> macos-arm64` | an IR bundle finished on the Mac by `bootstrap.sh` | builds; not yet run |
| iOS | `.app` | `blood build --target ios-arm64`, finished with Xcode on a Mac | not yet run ([iOS](ios.html)) |
| Terminal | a single program | `blood build` with batatui | being built ([TUI](tui.html)) |

Bloodwork runs these for you: pick Android or Web in its Target box and press F9 ([Bloodwork › Run targets](../bloodwork/run-targets.html)).

## Android details

The APK is built without Gradle: Blood builds the app as `libcell.so` with the NDK, `javac` and `d8` compile the
small Java mounter, `aapt2` links the manifest, `zipalign` and `apksigner` finish it with a local debug key. The
app id and label come from `CELL_APP_ID` and `CELL_APP_LABEL`.

## App settings

An app's name, version and capabilities are in `package.blood`, for Blood and TSX apps alike. The window title and
size are arguments to `cell.run`.

## Not yet

- Icons for every target, release signing keys for Android, App Bundles (`.aab`) for Google Play.
- `.deb`, AppImage or Flatpak for Linux; MSIX for Windows; a signed `.app` for macOS.
- One command that packages for any target (`blood cell package --target ...`).
- TSX apps packaged for anything but running with `cell-demos` on Linux.
