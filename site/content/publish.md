# Publish

Status: **by hand.** Bloodcell has no store tooling yet. What you can do today:

| Where | How today |
|---|---|
| Your own site | `tools/web/build-web.sh`, then copy the folder to any static host |
| Android, side-loaded | share the `.apk` (debug-signed) |
| Linux | share the program with its `assets/` folder |
| Google Play, App Store, Mac App Store, Microsoft Store, Flathub | not yet |

## A release by hand

1. Set `version` in `package.blood`.
2. Build each target ([Packaging](packaging.html)) with `--release`.
3. Measure it with `tools/perf/perf.py` and compare with the last release ([Performance](g-performance.html)).
4. Copy the outputs and write release notes.

## Not yet

- Release signing (Android upload key, Apple certificates, Windows code signing).
- Store listings (name, description, screenshots) kept with the app.
- Upload commands and a CI workflow that builds and publishes every target.
