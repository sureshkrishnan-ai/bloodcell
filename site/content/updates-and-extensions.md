# Updates, signed packages and extensions

Status: **not built.** This page says what exists instead and what the plan is, for four related features:
signed packages, over-the-air (OTA) updates, app updates and extensions.

## Today

- A new version of an app is a new build: a new program, APK or web folder.
- The web build updates when the site is updated (the browser fetches the new `surface.wasm`).
- Blood packages are pinned by hash in `package.lock`, so a build always uses the code it was locked with.

## Why it is harder for Blood than for JavaScript

A TSX app's screens are a JavaScript bundle: a signed bundle can replace or extend them without a store release.
A Blood app is native code; replacing it means replacing the program. Two ways are open:

1. **TSX parts in a Blood app.** Screens written in TSX run in QuickJS inside the app; a signed bundle can update
   those screens and talk to the app's Blood code through services.
2. **Screens as operations.** A designer form is data (`.form`): a signed form file could replace a screen whose
   handlers already exist in the app.

## The plan

| Feature | Plan |
|---|---|
| Signed packages | a `.bcpkg` (zip of bundle + assets + manifest) signed with a release key certified by a root key; hosts check the signature and a sequence number (no rollback) |
| OTA updates | the app checks a feed at start, downloads a newer signed package, tries it once, and falls back if it fails to start |
| App updates | a check for a newer program, APK or installer, shown to the user; the store's own update on Android |
| Extensions | signed packages that add screens or commands to a host app through an API the app declares, with their own capabilities |

## Not yet

All of it; see the [Roadmap](roadmap.html).
