# Notes

Markdown notes, kept as files. [Source: apps/notes/]({{repo}}/tree/main/apps/notes)

A list of notes with search and tags, an editor, a preview and both side by side. Every note is a Markdown file named after its title, in one folder you can open with any editor, sync or keep in Git.

<figure class="shot"><img src="assets/apps/notes-desktop.webp" width="1180" height="760" alt="Notes on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/notes-phone.webp" width="400" height="820" alt="Notes at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/notes-web.png" width="1280" height="800" alt="Notes in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## What it does

- Notes listed pinned first, then the latest changed, with a line of each
- Search through every note's text; `#tags` in the text become filters in the sidebar
- Write, Split (editor and preview side by side, the line between them dragged) and Preview
- A toolbar for bold, italic, headings, lists, checklists and code (on the line you are writing)
- Checklists (`- [ ]`) are boxes you tick in the preview
- Pin, delete (asked first), word and character counts
- Each note is a `.md` file named after its title (renamed once you stop typing); pins and times are in `.index.json`
- The first start writes four sample notes

### Keys on the desktop

| Keys | |
|---|---|
| Ctrl N | new note |
| Ctrl 1 / 2 / 3 | write / split / preview |
| Alt ↑ / Alt ↓ | the note before / after |
| Ctrl Shift P | pin or unpin |
| Ctrl Shift Backspace | delete |
| Esc | close the dialog |

## How it is built

**Screens and components.** `tap_col` rows, `search`, `chip` (tags), `segmented`, `toolbar`, `text_area`, `markdown`, `check` (checklists in the preview), `resizable` (split view), `toggle`, `dialog`, `toast`, `empty_state`, `nav_stack` (phone), `Ui.save` / `Ui.forget` (files), `Ui.every`.

**State and events.** `Notes` holds the notes (`Note`: file name, Markdown, pinned, time), the open one, the search and tag, and the mode. `main` reads the folder at the start; `keep` (in the view) hands every note's text to `Ui.save`, which the desktop host writes when it changes, and old file names to `Ui.forget`.

**Data.** `~/Documents/Bloodcell Notes/` (`BLOODCELL_DATA=<dir>` uses `<dir>/notes/`). The web and Android builds keep notes while the app runs.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/notes/main.blood) | the screens, the events and `main` (reading the folder) |
| [`notes.blood`]({{repo}}/tree/main/apps/notes/notes.blood) | titles, snippets, tags, file names, the list's order, checklists and the toolbar's formatting, with tests |
| [`look.blood`]({{repo}}/tree/main/apps/notes/look.blood) | shared look, dates and numbers |

## Code

### `keep` (main.blood)

The files are part of the view: every note is a `Ui.save(path, text)`; the desktop host writes only the ones whose text changed, and deletes the forgotten names.

```blood
/// The files: every note, the index, and the files of deleted or renamed notes.
fn keep(s: Notes, mut ui: cell.Ui) {
    if s.dir == "" { return }
    let idx = Index {}
    for n in s.notes {
        ui.save("${s.dir}/${n.file}", n.body)
        idx.notes.push(Meta { file: n.file.clone(), pinned: n.pinned, modified: n.modified })
    }
    ui.save("${s.dir}/.index.json", std.json.encode(idx))
    for f in s.gone { ui.forget("${s.dir}/${f}") }
}
```

### `settle` (main.blood)

A note takes its title's file name once typing stops (two quiet ticks): the old name goes to `gone`, so the host deletes it.

```blood
/// The open note takes its title's file name (once typing stops, or when another note opens).
fn settle(mut s: Notes) {
    if s.sel < 0 || s.sel.to_u64() >= s.notes.len() { return }
    let i = s.sel.to_u64()
    let want = unique_file(s.notes, file_for(title_of(s.notes[i].body)), s.sel)
    if want == s.notes[i].file { return }
    let old = s.notes[i].file.clone()
    s.notes[i].file = want.clone()
    // the old name goes (and a name used again is not deleted)
    let g = Vec.new<str>()
    for f in s.gone { if f != want { g.push(f.clone()) } }
    if old != "" { g.push(old) }
    s.gone = g
}
```

### `tags_of` (notes.blood)

`#tags` in the text, not Markdown headings: the sidebar's filters come from the notes themselves.

```blood
/// The #tags in the text, lower case, each once ("#trip", not a heading's "# ").
pub fn tags_of(body: str) -> Vec<str> {
    let out = Vec.new<str>()
    for l in body.split("\n") {
        for w0 in l.replace("\t", " ").split(" ") {
            let w = w0.trim()
            if w.len() < 2 || w.byte(0) != 35u8 { continue }
            let c = w.byte(1)
            if !((c >= 97u8 && c <= 122u8) || (c >= 65u8 && c <= 90u8)) { continue }
            let end = 1u64
            while end < w.len() {
                let b = w.byte(end)
                if (b >= 97u8 && b <= 122u8) || (b >= 65u8 && b <= 90u8) || (b >= 48u8 && b <= 57u8) || b == 45u8 || b == 95u8 { end = end + 1 } else { break }
            }
            let t = w[1..end].lower()
            let dup = false
            for x in out { if x == t { dup = true } }
            if !dup { out.push(t) }
        }
    }
    out
}
```

## Tests

`blood test` in `apps/notes`:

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

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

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
renderer). See [Performance numbers](perf.html) for how they are taken.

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
