# Apps

Real apps written with Bloodcell, built in waves: each one is useful on its own, measured with `tools/perf/perf.py`,
tested with `blood test`, and built from the same Blood code for Linux, Android and the web. They prove the
components on real work and find the gaps before you do. **Wave 1 is built**: eight apps, below.

<div class="app-grid">
<a class="app-card" href="app-ledgerline.html"><img src="assets/apps/ledgerline-desktop.webp" width="1280" height="800" alt="" loading="lazy"><span class="app-card__body"><strong>Ledgerline</strong><span>A trading desk on simulated prices.</span></span></a>
<a class="app-card" href="app-notes.html"><img src="assets/apps/notes-desktop.webp" width="1180" height="760" alt="" loading="lazy"><span class="app-card__body"><strong>Notes</strong><span>Markdown notes, kept as files.</span></span></a>
<a class="app-card" href="app-week.html"><img src="assets/apps/week-desktop.webp" width="1280" height="820" alt="" loading="lazy"><span class="app-card__body"><strong>Week</strong><span>A calendar: day, week and month, with reminders.</span></span></a>
<a class="app-card" href="app-tasks.html"><img src="assets/apps/tasks-desktop.webp" width="1160" height="740" alt="" loading="lazy"><span class="app-card__body"><strong>Tasks</strong><span>Lists, due dates, drag to reorder, a Today view.</span></span></a>
<a class="app-card" href="app-gauges.html"><img src="assets/apps/gauges-desktop.png" width="1180" height="800" alt="" loading="lazy"><span class="app-card__body"><strong>Gauges</strong><span>A system monitor: CPU, memory, disks, network, processes.</span></span></a>
<a class="app-card" href="app-settings.html"><img src="assets/apps/settings-desktop.webp" width="1080" height="760" alt="" loading="lazy"><span class="app-card__body"><strong>Settings</strong><span>Sections of switches, fields and choices, saved with a toast.</span></span></a>
<a class="app-card" href="app-photos.html"><img src="assets/apps/photos-desktop.webp" width="1180" height="780" alt="" loading="lazy"><span class="app-card__body"><strong>Photos</strong><span>Albums in a grid and a viewer.</span></span></a>
<a class="app-card" href="app-weather.html"><img src="assets/apps/weather-desktop.webp" width="1180" height="800" alt="" loading="lazy"><span class="app-card__body"><strong>Weather</strong><span>Today, the hours and the week for the places you keep.</span></span></a>
</div>

<style>
.app-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; margin: 20px 0 28px; }
.app-card { display: flex; flex-direction: column; border: 1px solid var(--rule); border-radius: 14px; overflow: hidden; background: var(--panel); color: var(--ink); }
.app-card:hover { text-decoration: none; border-color: var(--ink3); }
.app-card img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top left; background: #101012; }
.app-card__body { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px 14px; }
.app-card__body span { color: var(--ink2); font-size: 13.5px; line-height: 1.4; }
</style>

Source: [Ledgerline]({{repo}}/tree/main/apps/ledgerline) · [Notes]({{repo}}/tree/main/apps/notes) · [Week]({{repo}}/tree/main/apps/week) · [Tasks]({{repo}}/tree/main/apps/tasks) · [Gauges]({{repo}}/tree/main/apps/gauges) · [Settings]({{repo}}/tree/main/apps/settings) · [Photos]({{repo}}/tree/main/apps/photos) · [Weather]({{repo}}/tree/main/apps/weather). Build any of them with `apps/build.sh <app> linux|web|android`.

| App | What it is | Status |
|---|---|---|
| [Ledgerline](app-ledgerline.html) | A trading desk on simulated prices. | built (wave 1) |
| [Notes](app-notes.html) | Markdown notes, kept as files. | built (wave 1) |
| [Week](app-week.html) | A calendar: day, week and month, with reminders. | built (wave 1) |
| [Tasks](app-tasks.html) | Lists, due dates, drag to reorder, a Today view. | built (wave 1) |
| [Gauges](app-gauges.html) | A system monitor: CPU, memory, disks, network, processes. | built (wave 1) |
| [Settings](app-settings.html) | Sections of switches, fields and choices, saved with a toast. | built (wave 1) |
| [Photos](app-photos.html) | Albums in a grid and a viewer. | built (wave 1) |
| [Weather](app-weather.html) | Today, the hours and the week for the places you keep. | built (wave 1) |

## Planned

The other showcase apps, in waves of eight. Each will be a real app, measured, for Linux, Android and the web.

| App | What it is | Wave |
|---|---|---|
| Tally | small-business books: invoices, expenses, a dashboard of the month | 2 |
| Mailroom | email with accounts, folders, a message list and a reader | 2 |
| Tidepool | a terminal with tabs, splits and a command palette | 2 |
| Diffbook | a Git client: changes, staged lines, history, branches | 2 |
| Spindle | a music player with a library, queue and now-playing screen | 2 |
| Habits | daily habits with streaks and reminders | 2 |
| Pocket | personal budget: accounts, categories, a donut of the month | 3 |
| Shelfwise | stock and orders for a small shop, with a barcode field | 3 |
| Probe | an HTTP client and request log with saved collections | 3 |
| Folders | a file manager with tabs, a tree, previews and search | 3 |
| Pages | an EPUB and Markdown reader with a library | 3 |
| Radio dial | internet radio by country, with favourites | 3 |
| Tiles | board games (2048, mahjong solitaire) on the canvas | 3 |

Wave 2 needs features from the [Roadmap](roadmap.html): requests off the UI thread, notifications, audio.

## Also built

- **Calculator** (a Bloodwork project, measured against the TSX one) and **Counter** (`examples/counter`, the smallest app).
- The [Gallery](gallery.html) (`examples/gallery`) with every component, and the component showcases `examples/showcase`, `showcase3` and `showcase4`.
- **Bloodwork**, the IDE for Blood and Bloodcell (Qt today), documented on its own site.
