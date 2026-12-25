# Ledgerline

A trading desk on simulated prices. [Source: apps/ledgerline/]({{repo}}/tree/main/apps/ledgerline)

Watchlists with live sparklines, a chart per symbol with five ranges, order entry (market and limit), positions with their gain, the orders of the day and a news column. Keyboard-first on the desktop; a stack of pages on a phone.

**Nothing here is real money or real markets.** The twelve companies are made up, their prices are a random walk computed on the device, and no order ever leaves it. There is no network code and no broker.

<figure class="shot"><img src="assets/apps/ledgerline-desktop.webp" width="1280" height="800" alt="Ledgerline on the Linux desktop" loading="lazy"><figcaption>On the Linux desktop.</figcaption></figure>

<div class="app-pair">
<figure class="shot"><img src="assets/apps/ledgerline-phone.webp" width="400" height="820" alt="Ledgerline at phone width" loading="lazy"><figcaption>At phone width: the same code switches to pages.</figcaption></figure>
<figure class="shot"><img src="assets/apps/ledgerline-web.png" width="1280" height="800" alt="Ledgerline in a browser" loading="lazy"><figcaption>The web build (WebAssembly) in Chromium.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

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

### Keys on the desktop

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

## How it is built

**Screens and components.** `tap_row` rows with `sparkline_in`, `segmented`, `search`, `canvas` (the price chart, drawn with `cell.Paint`), `grid` of stat cells, `tabs`, `data_table` (positions, orders), `number`, `chip`, `text_box`, `alert`, `status_badge`, `command_palette`, `dialog`, `toast`, `nav_stack` (phone), `Ui.every` (a tick a second), `Ui.shortcut`, `Ui.save`.

**State and events.** `Ledgerline` holds the market (`Market`: quotes, headlines, the random-walk seed), the account (`Account`: cash, positions, orders, watchlist) and what the screen shows (selected symbol, range, list, ticket fields). Every second a tick moves the market (`Market.tick`) and fills limit orders the price reached (`Account.match_orders`). Presses select symbols, fill the ticket and place orders (`Account.place`).

**Data.** `~/.local/share/bloodcell/ledgerline/account.json` (or `$XDG_DATA_HOME`; `BLOODCELL_DATA=<dir>` puts it in `<dir>/ledgerline/`). The web and Android builds keep the account while the app runs.

**Files.**

| File | |
|---|---|
| [`main.blood`]({{repo}}/tree/main/apps/ledgerline/main.blood) | the screens: the desk (three columns or two), the phone pages, the events, `main` |
| [`market.blood`]({{repo}}/tree/main/apps/ledgerline/market.blood) | the simulated market (prices, history, headlines) and the account (orders, fills, positions), with their tests |
| [`look.blood`]({{repo}}/tree/main/apps/ledgerline/look.blood) | the theme, numbers, dates and chart drawing shared by the Bloodcell apps |

## Code

### `Account.fill` (market.blood)

A fill changes the position: a buy averages the price paid, a sell realises the gain; cash follows. The tests check both.

```blood
/// A fill: the position grows (its average price follows) or shrinks (the gain is realised), and the cash moves.
pub fn Account.fill(mut a: Account, sym: str, buy: bool, qty: f64, price: f64) {
    let kept = Vec.new<Position>()
    let found = false
    for p in a.positions {
        if p.sym != sym { kept.push(p.clone()); continue }
        found = true
        if buy {
            let q = p.qty + qty
            kept.push(Position { sym: sym.clone(), qty: q, cost: (p.qty * p.cost + qty * price) / q })
        } else {
            a.realized = a.realized + (price - p.cost) * qty
            let q = p.qty - qty
            if q > 0.0 { kept.push(Position { sym: sym.clone(), qty: q, cost: p.cost }) }
        }
    }
    if !found && buy { kept.push(Position { sym: sym.clone(), qty, cost: price }) }
    a.positions = kept
    a.cash = if buy { a.cash - qty * price } else { a.cash + qty * price }
}
```

### `Market.step_prices` (market.blood)

One tick of the simulated market: a bell-shaped random step per symbol, a small pull back towards the open, the day's high, low and volume.

```blood
/// Every price moves one step (a tick).
pub fn Market.step_prices(mut m: Market) {
    for i in 0..m.quotes.len() {
        m.seed = rnd_next(m.seed)
        let w = wiggle(m.seed)
        m.seed = rnd_next(rnd_next(rnd_next(m.seed)))
        let q = m.quotes[i].clone()
        // a little pull back towards the open, so a day does not run away
        let pull = (q.open - q.last) / q.open * 0.002
        let next = q.last * (1.0 + w * q.sigma + pull)
        let p = if next < 0.01 { 0.01 } else { next }
        m.quotes[i].last = p
        if p > q.high { m.quotes[i].high = p }
        if p < q.low { m.quotes[i].low = p }
        m.quotes[i].volume = q.volume + (rnd_unit(m.seed) * 2400.0 + 100.0).to_i64().to_f64()
        m.quotes[i].day.push(p)
        if m.quotes[i].day.len() > DAY_POINTS { m.quotes[i].day.drop_front(1) }
    }
}
```

### `watchlist` (main.blood)

A watchlist row is a `tap_row`: the symbol, a sparkline coloured by the day's direction, the price and a badge, pressed as one.

```blood
/// The list of symbols: search, Watchlist / All / Movers, a row each with its sparkline.
fn watchlist(s: Ledgerline, mut ui: cell.Ui, phone: bool) {
    ui.search("q", s.q, "Search symbols")
    ui.segmented("list", "Watchlist\nAll\nMovers", s.list)
    let rows = s.listed()
    fresh_ids(mut ui, (s.gen % 2) * 500)
    if rows.len() == 0 {
        if s.q != "" { ui.empty_state("clear_q", "cell:search", "No matches", "No symbol or company has “${s.q}” in it.", "Clear the search") }
        else { ui.empty_state("show_all", "cell:star", "Your watchlist is empty", "Star a symbol (Ctrl D) to keep it here.", "Show all symbols") }
        return
    }
    ui.scroll(cell.Layout { gap: 4.0 }) { mut ui =>
        for i in rows {
            let q = s.m.quotes[i].clone()
            let c = change_of(q)
            let on = !phone && i.to_i64() == s.sel
            ui.tap_row("w${i}", cell.Layout { gap: 10.0, align: "center", pad: 10.0, radius: 10.0, bg: if on { SEL_BG } else { "" },
                                               cls: "hover:bg-[#222226]" }) { mut ui =>
                ui.col(cell.Layout { gap: 1.0, width: 92.0 }) { mut ui =>
                    ui.label(q.sym)
                    ui.class("font-bold")
                    ui.caption(q.name)
                }
                ui.sparkline_in(csv(thin(q.day, 40)), if phone { 90.0 } else { 70.0 }, 28.0, up_colour(c))
                ui.spacer()
                ui.col(cell.Layout { gap: 3.0, align: "end" }) { mut ui =>
                    ui.label(fixed(q.last, 2))
                    ui.class("font-semibold")
                    ui.status_badge(pct(c), if c < 0.0 { "error" } else { "success" }, "soft")
                }
            }
        }
    }
}
```

## Tests

`blood test` in `apps/ledgerline`:

- the list shows the watchlist, all symbols, or the movers in order (`main.blood`)
- keys move the selection, a press places an order and the toast says so (`main.blood`)
- the market is the same for the same seed and moves on each tick (`market.blood`)
- a headline comes every 17 seconds (`market.blood`)
- history ends at the price now and has the range's length (`market.blood`)
- buying and selling move cash, shares and the average price (`market.blood`)
- orders are checked: cash, shares, whole numbers (`market.blood`)
- a market order fills now, a limit waits until the price reaches it (`market.blood`)
- the watchlist stars and unstars (`market.blood`)
- numbers read well (`market.blood`)

## Performance

`tools/perf/perf.py linux` (Xvfb; a 4-core x86-64 without AVX2):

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
renderer). See [Performance numbers](perf.html) for how they are taken.

## Build

From the repository's root (the Blood compiler on the PATH as `blood`, or `BLOOD=<path>`):

```sh
apps/build.sh ledgerline linux      # -> apps/ledgerline/.bloodwork/bin/ledgerline
apps/build.sh ledgerline web        # -> apps/ledgerline/.bloodwork/web/site (serve the folder over http)
apps/build.sh ledgerline android    # -> apps/ledgerline/.bloodwork/android/ledgerline.apk (id dev.bloodcell.ledgerline)
```

The Linux build links with the wgpu toolchain (`BLOOD_CC`, `BLOOD_CPU=generic` on machines without AVX2). The web and
Android builds use Bloodwork's generators (`BLOODWORK=<Bloodwork's ide folder>`): they wrap the same `Ledgerline` state and
`view` / `on` in the browser surface or the Android JNI step. Tests: `cd apps/ledgerline && blood test`.

## Known gaps

- The market is a simulation: no real quotes (the apps have no networking yet), and it starts fresh each time the app opens
- The ticket has no stop orders or short selling
- On Android the market moves when you touch the screen (Android builds have no timer yet)
