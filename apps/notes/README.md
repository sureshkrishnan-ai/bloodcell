# Notes

Markdown notes, kept as files. A [Bloodcell](../../README.md) app, written in Blood with `cell.Ui`: the same code runs as a Linux window,
an Android app and a web page.

A list of notes with search and tags, an editor, a preview and both side by side. Every note is a Markdown file named after its title, in one folder you can open with any editor, sync or keep in Git.

| Desktop | Phone width | Web |
|---|---|---|
| ![Notes on the desktop](docs/notes-desktop.webp) | ![Notes at phone width](docs/notes-phone.webp) | ![Notes in the browser](docs/notes-web.png) |

Light by default; it follows the system's light or dark setting (`CELL_SCHEME=light|dark` forces one). Dark:

![Notes in the dark theme](docs/notes-desktop-dark.webp)

## What it does

- Notes listed pinned first, then the latest changed, with a line of each
- Search through every note's text; `#tags` in the text become filters in the sidebar
- Write, Split (editor and preview side by side, the line between them dragged) and Preview
- A toolbar for bold, italic, headings, lists, checklists and code (on the line you are writing)
- Checklists (`- [ ]`) are boxes you tick in the preview
- Pin, delete (asked first), word and character counts
- Each note is a `.md` file named after its title (renamed once you stop typing); pins and times are in `.index.json`
- The first start writes four sample notes

## Keys (desktop)

| Keys | |
|---|---|
| Ctrl N | new note |
| Ctrl 1 / 2 / 3 | write / split / preview |
| Alt ↑ / Alt ↓ | the note before / after |
| Ctrl Shift P | pin or unpin |
| Ctrl Shift Backspace | delete |
| Esc | close the dialog |

## Data

`~/Documents/Bloodcell Notes/` (`BLOODCELL_DATA=<dir>` uses `<dir>/notes/`). The web and Android builds keep notes while the app runs.

## Code

| File | |
|---|---|
| `main.blood` | the screens, the events and `main` (reading the folder) |
| `notes.blood` | titles, snippets, tags, file names, the list's order, checklists and the toolbar's formatting, with tests |
| `look.blood` | shared look, dates and numbers |

Components: `tap_col` rows, `search`, `chip` (tags), `segmented`, `toolbar`, `text_area`, `markdown`, `check` (checklists in the preview), `resizable` (split view), `toggle`, `dialog`, `toast`, `empty_state`, `nav_stack` (phone), `Ui.save` / `Ui.forget` (files), `Ui.every`.

`Notes` holds the notes (`Note`: file name, Markdown, pinned, time), the open one, the search and tag, and the mode. `main` reads the folder at the start; `keep` (in the view) hands every note's text to `Ui.save`, which the desktop host writes when it changes, and old file names to `Ui.forget`.

## Tests

`blood test` in this folder runs:

- typing changes the note; the file follows its title once typing stops (`main.blood`)
- new, pin, delete (`main.blood`)
- a checklist box ticks its line (`main.blood`)
- titles, snippets and words come from the text (`notes.blood`)
- tags are #words, not headings (`notes.blood`)
- file names are safe and unique (`notes.blood`)
- the list puts pins first, then the latest, and filters (`notes.blood`)
- checklists flip and the toolbar formats the last line (`notes.blood`)
- times read as people say them (`notes.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.2 MB |
| Start to window | 247 ms |
| Memory (resident) | 237.9 MB |
| Memory (peak) | 237.9 MB |
| CPU while idle | 2.4 % |
| Web (surface.wasm) | 1.7 MB |
| Android APK | 0.4 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh notes linux      # -> apps/notes/.bloodwork/bin/notes
apps/build.sh notes web        # -> apps/notes/.bloodwork/web/site (serve the folder over http)
apps/build.sh notes android    # -> apps/notes/.bloodwork/android/notes.apk (id dev.bloodcell.notes)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Notes` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/notes && blood test`.

## Known gaps

- The toolbar formats the last line (the text area does not tell the app where the cursor is)
- No images in notes; the preview shows Markdown's text features
- Files changed by another program while Notes is open are not reloaded

## Licence

MIT, as the rest of Bloodcell.
