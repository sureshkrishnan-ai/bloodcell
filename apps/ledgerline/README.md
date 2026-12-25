# Ledgerline

A trading desk on simulated prices. A [Bloodcell](../../README.md) app designed as a form in Bloodwork (open this
folder in Bloodwork and press F12: the screen is `main_form.form`, its code `main_form.blood`). It runs as a Linux
window and a web page. See [FORMS.md](../FORMS.md) for how it was converted from code.

Watchlists with live sparklines, a chart per symbol with five ranges, order entry (market and limit), positions with their gain, the orders of the day and a news column. Keyboard-first on the desktop.

**Nothing here is real money or real markets.** The twelve companies are made up, their prices are a random walk computed on the device, and no order ever leaves it. There is no network code and no broker.

| Running (Linux) | In Bloodwork's designer |
|---|---|
| ![Ledgerline on the desktop](docs/ledgerline-desktop.webp) | ![Ledgerline's form in the designer](docs/ledgerline-designer.png) |

## What it does

- Watchlist / All / Movers, with search; each row has a live sparkline, the price and the day's change
- The chart of the chosen symbol: today (live, a point a second), a week, a month, six months, a year; yesterday's close dashed on the live chart
- Open, high, low, previous close, volume and what you hold, at a glance
- Order ticket: buy or sell, market or limit, shares with quick sizes (1, 10, 50, 100, Max), the estimated cost, checks for cash and shares
- Limit orders wait and fill when the price reaches them; open orders can be cancelled
- Positions with average cost, value, gain and gain %; realised and unrealised totals
- A news column of simulated headlines that move their stocks; a press opens the symbol
- A command palette (Ctrl K) to jump to any symbol; Pause (Ctrl P) freezes the market
- Your account (cash, positions, orders, watchlist) is kept in a file and comes back next time

## Keys (desktop)

| Keys | |
|---|---|
| ↑ / ↓ | previous / next symbol in the list |
| Ctrl 1 … Ctrl 5 | chart range |
| Ctrl B / Ctrl E | buy / sell |
| Ctrl Enter | place the order |
| Ctrl D | watch or unwatch the symbol |
| Ctrl K | find a symbol |
| Ctrl P | pause the market |
| F1 | the keys |
| Esc | close |

## Data

`~/.local/share/bloodcell/ledgerline/account.json` (or `$XDG_DATA_HOME`; `BLOODCELL_DATA=<dir>` puts it in `<dir>/ledgerline/`). The web and Android builds keep the account while the app runs.

## Code

| File | |
|---|---|
| `main_form.form` | the screen (1280 x 800), edited in Bloodwork's designer |
| `main_form.blood` | the form's code: `MainFormData` (the state), `refresh` (state onto the controls), the event handlers, tests |
| `gen/` | written by the designer from the form on every save (do not edit) |
| `main.blood` | `main`: the clock and the saved account, then the window |
| `market.blood` | the simulated market (prices, history, headlines) and the account (orders, fills, positions), with their tests |
| `look.blood` | the theme, numbers, dates and chart drawing shared by the Bloodcell apps |

Components (all from the palette): Panel (the columns, cards and twelve watchlist row slots), Label, StatusBadge,
Sparkline, SearchBox, Segmented, EmptyState, Avatar, ToggleButton, PaintBox (the price chart, drawn with `cell.Paint`),
Tabs, DataGrid (positions, orders), NumberInput, Chip, TextBox, Divider, Button, KeyCap, CommandPalette, Dialog, Toast,
a Timer (a tick a second) and Actions (the keys).

`MainFormData` holds the market (`Market`: quotes, headlines, the random-walk seed), the account (`Account`: cash, positions, orders, watchlist) and what the screen shows (selected symbol, range, list, ticket fields). Every second a tick moves the market (`Market.tick`) and fills limit orders the price reached (`Account.match_orders`). Presses select symbols, fill the ticket and place orders (`Account.place`).

## Tests

`blood test` in this folder runs:

- the list shows the watchlist, all symbols, or the movers in order (`main_form.blood`)
- the form shows the list in its row slots and the chosen symbol (`main_form.blood`)
- keys move the selection, a press places an order and the toast says so (`main_form.blood`)
- the market is the same for the same seed and moves on each tick (`market.blood`)
- a headline comes every 17 seconds (`market.blood`)
- history ends at the price now and has the range's length (`market.blood`)
- buying and selling move cash, shares and the average price (`market.blood`)
- orders are checked: cash, shares, whole numbers (`market.blood`)
- a market order fills now, a limit waits until the price reaches it (`market.blood`)
- the watchlist stars and unstars (`market.blood`)
- numbers read well (`market.blood`)

## Performance

Measured with `tools/perf/perf.py linux` (Xvfb, this repository's build machine: a 4-core x86-64 without AVX2):

| Measure | Value |
|---|---|
| Program size | 3.3 MB |
| Start to window | 108 ms |
| Memory (resident) | 245.8 MB |
| Memory (peak) | 245.8 MB |
| CPU while idle | 5.4 % |
| Web (surface.wasm) | 1.8 MB |
| Android APK | 0.5 MB |

Most of the resident memory is the desktop GPU host itself (about 230 MB for any app under Xvfb, with Mesa's software
renderer); the web size is the WebAssembly module before compression; the APK holds the app as a 64-bit ARM library.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh ledgerline linux      # -> apps/ledgerline/.bloodwork/bin/ledgerline
apps/build.sh ledgerline web        # -> apps/ledgerline/.bloodwork/web/site (serve the folder over http)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The builds
write `gen/` from the form first, with Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`); the web build
wraps the same form in the browser surface. Tests: `cd apps/ledgerline && blood test`.

## Known gaps

- The market is a simulation: no real quotes (the apps have no networking yet), and it starts fresh each time the app opens
- The ticket has no stop orders or short selling
- The form is laid out for a desktop window (1280 x 800). The phone layout of the code version (Markets / Portfolio /
  News pages) is not carried over: a phone needs its own form, so there is no Android build for now
- The performance figures above were measured on the code version

## Licence

MIT, as the rest of Bloodcell.
