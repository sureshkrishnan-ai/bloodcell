# Bloodcell apps

Real apps written with Bloodcell, the first wave of the showcase. Each folder is a Blood package with its README
(what it does, keys, data, tests, performance numbers, how to build), its code and its tests.

| App | | |
|---|---|---|
| [Ledgerline](ledgerline/) | A trading desk on simulated prices. | ![Ledgerline](ledgerline/docs/ledgerline-desktop.png) |
| [Notes](notes/) | Markdown notes, kept as files. | ![Notes](notes/docs/notes-desktop.png) |
| [Week](week/) | A calendar: day, week and month, with reminders. | ![Week](week/docs/week-desktop.png) |
| [Tasks](tasks/) | Lists, due dates, drag to reorder, a Today view. | ![Tasks](tasks/docs/tasks-desktop.png) |
| [Gauges](gauges/) | A system monitor: CPU, memory, disks, network, processes. | ![Gauges](gauges/docs/gauges-desktop.png) |
| [Settings](settings/) | Sections of switches, fields and choices, saved with a toast. | ![Settings](settings/docs/settings-desktop.png) |
| [Photos](photos/) | Albums in a grid and a viewer. | ![Photos](photos/docs/photos-desktop.png) |
| [Weather](weather/) | Today, the hours and the week for the places you keep. | ![Weather](weather/docs/weather-desktop.png) |

Build one: `apps/build.sh <app> linux|web|android` (from the repository's root). Test one: `cd apps/<app> && blood test`.

`common/look.blood.in` is the look, numbers, dates and chart drawing the apps share: each app has a copy
(`look.blood`) with its own namespace, so every app folder builds on its own (`sh apps/common/sync.sh` updates the
copies). `common/index.html` is the page around the web builds.
