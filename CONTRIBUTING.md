# Contributing to Bloodcell

Thank you for helping. Issues and pull requests are welcome.

- **Before a pull request:** `blood check` and `blood test` from the repository (inside a Blood workspace, see the
  README) must pass. A new component comes with a gallery demo (`examples/gallery`), a page in `site/content`
  and tests where it has logic.
- **Style:** follow the code around you: plain names, short doc comments that say what a thing is for, no
  imports (Blood has none: everything is a dot path like `cell.Ui`).
- **Docs:** pages are Markdown in `site/content`, listed in `site/nav.txt`. Rebuild with `tools/site/cell_site site`
  and copy `site/out/` to `docs-site/` when the published docs should change. Links to source files use
  `{{repo}}` (the base in `site/repo.txt`).
- **Platforms:** say which ones you tried (Linux, web, Android, terminal). Changes to the screen operations
  (`src/forms`) need the Android mounter (`platforms/android/java`) and the web host (`tools/web/js`) to follow.
- **Licence:** contributions are under the MIT licence of this repository. Do not add code you cannot license
  that way; list any third-party code in `THIRD_PARTY.md`.
- **Blood itself:** gaps in the language or its packages go to [Blood](https://github.com/anomalyco/blood);
  `docs/UPSTREAM.md` keeps the ones we found.
