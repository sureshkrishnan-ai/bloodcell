# Settings

Sections of switches, fields and choices, saved with a toast. [Source: apps/settings/]({{repo}}/tree/main/apps/settings)

A settings app with seven sections, a search that finds any setting, live theming (dark or light and an accent colour change the app as you pick them), checks before saving, and Save / Revert with a toast.

<figure class="shot"><img src="assets/apps/settings-desktop.webp" width="1080" height="760" alt="Settings on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/settings-phone.webp" width="400" height="820" alt="Settings at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/settings-web.png" width="1280" height="800" alt="Settings in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## What it does

- Account: name, email, username, about you, with checks (the email must be an address); a new password with a strength meter
- Appearance: dark or light, seven accent colours, text size with a preview, reduce motion, compact lists
- Notifications: push, weekly email, sounds, badges, quiet hours from–to
- Privacy: usage numbers, crash reports, location (never, while using, always), clear history (asked first)
- Language and region: language, region, 24-hour clock, first day of the week
- Keyboard: shortcuts recorded by pressing them
- About
- Search: type a word and the matching settings are listed; a press goes to them
- A bar shows unsaved changes, with Revert and Save; saved settings are kept in a file

### Keys on the desktop

| Keys | |
|---|---|
| Ctrl S | save |
| Ctrl Z | revert |
| Ctrl 1 … Ctrl 7 | go to a section |
| Esc | close a dialog, clear the search |

## How it is built

**Screens and components.** `tap_row` (sections, search results), `search`, `avatar`, `text_box`, `text_area`, `password`, `progress` (strength), `alert`, `segmented`, `chip` (accent colours), `slider`, `switch`, `time_field`, `radio`, `select`, `shortcut_input`, `kbd`, `dialog`, `toast`, `nav_stack` (phone), `Ui.save`.

**State and events.** `Settings` holds two `Prefs`: the saved ones and the current ones. Every control changes `cur`; the theme is made from `cur`, so the app restyles as you pick. A bar shows while `cur` differs from `saved`; Save checks the account (`problems`) and copies `cur` to `saved`, which the view keeps in a file with `Ui.save`.

**Data.** `~/.config/bloodcell/settings.json` (or `$XDG_CONFIG_HOME`; `BLOODCELL_DATA=<dir>`: `<dir>/settings/`). The web and Android builds keep settings while the app runs.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/settings/main.blood) | the sections, checks, search, events and `main` |
| [`look.blood`]({{repo}}/tree/main/apps/settings/look.blood) | shared look |

## Code

### `theme_of` (main.blood)

The app's theme comes from the settings themselves: dark or light, and the chosen accent.

```blood
/// The app's theme from the settings: dark or light, and the accent.
pub fn theme_of(p: Prefs) -> cell.Theme {
    if p.look == 1 {
        cell.Theme { bg: "#f5f5f7", fg: "#1c1c1e", muted: "#6e6e73", field: "#ffffff", raised: "#e5e5ea", accent: p.accent.clone(), on_accent: "#ffffff", dark: false }
    } else {
        app_theme(p.accent, "#ffffff")
    }
}
```

### `problems` (main.blood)

Checks before saving: a name, an email that looks like one, a username without spaces.

```blood
/// Why the account fields cannot be saved ("" when they can).
pub fn problems(p: Prefs) -> str {
    if p.name.trim() == "" { return "Your name cannot be empty." }
    let at = p.email.find("@") ?? p.email.len()
    if at == 0 || at >= p.email.len() || !p.email[at..p.email.len()].contains(".") || p.email.contains(" ") { return "“${p.email}” is not an email address." }
    if p.handle.contains(" ") || p.handle.trim() == "" { return "A username has no spaces." }
    ""
}
```

### `save_bar` (main.blood)

The unsaved-changes bar: shown only while the current settings differ from the saved ones.

```blood
fn save_bar(s: Settings, mut ui: cell.Ui) {
    if !changed(s.cur, s.saved) { return }
    let why = problems(s.cur)
    ui.row(cell.Layout { gap: 10.0, pad: 12.0, align: "center", bg: if s.cur.look == 1 { "#e5e5ea" } else { "#1e1e22" } }) { mut ui =>
        ui.icon("cell:info", 18.0)
        ui.label(if why != "" { why } else { "You have changes that are not saved." })
        ui.spacer()
        ui.button("revert", "Revert")
        ui.primary("save", "Save")
    }
}
```

## Tests

`blood test` in `apps/settings`:

- the account is checked before it is saved (`main.blood`)
- passwords: strength (`main.blood`)
- search finds settings in every section (`main.blood`)
- changes, save and revert (`main.blood`)

## Performance

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.2 MB |
| Start to window | 155 ms |
| Memory (resident) | 235.2 MB |
| Memory (peak) | 235.2 MB |
| CPU while idle | 0.6 % |
| Web (surface.wasm) | 1.7 MB |
| Android APK | 0.4 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer). See [Performance numbers](perf.html) for how they are taken.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh settings linux      # -> apps/settings/.bloodwork/bin/settings
apps/build.sh settings web        # -> apps/settings/.bloodwork/web/site (serve the folder over http)
apps/build.sh settings android    # -> apps/settings/.bloodwork/android/settings.apk (id dev.bloodcell.settings)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Settings` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/settings && blood test`.

## Known gaps

- Automatic theme shows the dark look (no system appearance reading yet)
- The settings are the app's own: other apps do not read them yet
