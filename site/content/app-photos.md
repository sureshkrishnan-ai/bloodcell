# Photos

Albums in a grid and a viewer. [Source: apps/photos/]({{repo}}/tree/main/apps/photos)

Albums of pictures in a grid you can make bigger or smaller, and a viewer with next and previous, a slideshow, fit or fill, details and favourites. The Linux app shows its sample albums and the folders in `~/Pictures` (or a folder you name: `photos <folder>`); the web and Android builds show the samples.

<figure class="shot"><img src="assets/apps/photos-desktop.webp" width="1180" height="780" alt="Photos on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/photos-phone.webp" width="400" height="820" alt="Photos at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/photos-web.png" width="1280" height="800" alt="Photos in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## What it does

- All photos, Favourites and each album (a folder) with its count
- A grid of thumbnails, two to eight across (Ctrl + / Ctrl −), with search
- The viewer: ‹ › and the arrow keys, Fit or Fill, a slideshow (a photo every 3 seconds), the details (album, size, date, file)
- Favourites (♥ or F), kept in a file
- Twelve sample pictures in three albums, made by this repository's own code (`tools/make-samples.py`): no one else's photos

### Keys on the desktop

| Keys | |
|---|---|
| ← / → | previous / next photo |
| F | favourite |
| Space | slideshow |
| I | details |
| Esc | back to the album |
| Ctrl + / Ctrl − | bigger / smaller thumbnails |

## How it is built

**Screens and components.** `picture` (thumbnails with `cover`, the viewer with `contain` / `cover`), `grid` of `tap_col` tiles, `tap_row` albums, `search`, `toggle`, `empty_state`, `toast`, `nav_stack` (phone), `Ui.every` (slideshow), `Ui.shortcut` (arrows, F, Space, I), `Ui.save`.

**State and events.** `Photos` holds the pictures (`Pic`: source, name, album, size, time), the album and search, the open picture and the favourites. `main` reads the folder (and its folders, one level down, as albums) and adds the pictures to the samples; the grid and viewer are functions of that list (`shown`, `step`).

**Data.** Favourites: `~/.local/share/bloodcell/photos/favourites.txt` (`BLOODCELL_DATA=<dir>`: `<dir>/photos/`; with it set, `~/Pictures` is not read). Pictures are only read, never changed.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/photos/main.blood) | albums, the grid, the viewer, events and `main` (reading the folders) |
| [`assets/photos/`]({{repo}}/tree/main/apps/photos/assets/photos/) | the sample albums |
| [`tools/make-samples.py`]({{repo}}/tree/main/apps/photos/tools/make-samples.py) | how the samples were made (Pillow) |
| [`look.blood`]({{repo}}/tree/main/apps/photos/look.blood) | shared look |

## Code

### `albums` (main.blood)

Albums are not stored: they come from the pictures, in the order they first appear, with their counts.

```blood
/// The albums, in the order they first appear, with how many pictures each has.
pub fn albums(pics: Vec<Pic>) -> Vec<(str, i64)> {
    let out = Vec.new<(str, i64)>()
    for p in pics {
        let found = false
        let next = Vec.new<(str, i64)>()
        for a in out {
            let (n, c) = a.clone()
            if n == p.album { next.push((n, c + 1)); found = true } else { next.push((n, c)) }
        }
        if !found { next.push((p.album.clone(), 1)) }
        out = next
    }
    out
}
```

### `shown` (main.blood)

The grid's pictures: the album (or favourites) and the search.

```blood
/// The pictures the grid shows: the album's (all, favourites) that match the search, as indexes.
pub fn shown(s: Photos) -> Vec<u64> {
    let out = Vec.new<u64>()
    let ql = s.q.trim().lower()
    for i in 0..s.pics.len() {
        let p = s.pics[i].clone()
        if s.album == "★" && !s.favs.contains(",${p.src},") { continue }
        if s.album != "" && s.album != "★" && p.album != s.album { continue }
        if ql != "" && !p.name.lower().contains(ql) && !p.album.lower().contains(ql) { continue }
        out.push(i)
    }
    out
}
```

### `step` (main.blood)

Next and previous wrap round the pictures the grid shows, so the viewer follows the album and search.

```blood
fn step(mut s: Photos, by: i64) {
    let v = shown(s)
    if v.len() == 0 { return }
    let at: i64 = 0
    for k in 0..v.len() { if v[k].to_i64() == s.open { at = k.to_i64() } }
    let n = v.len().to_i64()
    s.open = v[(((at + by) % n + n) % n).to_u64()].to_i64()
}
```

## Tests

`blood test` in `apps/photos`:

- samples, albums and the grid's filters (`main.blood`)
- the viewer steps round the album and favourites stick (`main.blood`)

## Performance

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.1 MB |
| Start to window | 207 ms |
| Memory (resident) | 245.8 MB |
| Memory (peak) | 245.8 MB |
| CPU while idle | 0.6 % |
| Web (surface.wasm) | 1.6 MB |
| Android APK | 1.3 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer). See [Performance numbers](perf.html) for how they are taken.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh photos linux      # -> apps/photos/.bloodwork/bin/photos
apps/build.sh photos web        # -> apps/photos/.bloodwork/web/site (serve the folder over http)
apps/build.sh photos android    # -> apps/photos/.bloodwork/android/photos.apk (id dev.bloodcell.photos)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Photos` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/photos && blood test`.

## Known gaps

- At most 400 pictures from your folders, one folder level down
- No editing, rotating or deleting
- Thumbnails are the full pictures scaled by the GPU (large folders use memory)
