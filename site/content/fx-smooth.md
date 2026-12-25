# The Smooth look

An opt-in theme for any Bloodcell app: glass islands over a soft wallpaper, translucent wells for controls and
rows, lit rims and soft shadows, hover and press that glide on springs, toasts that fade in as pills. The colours
stay generic: neutral surfaces and one blue accent (`#007AFF` light, `#0A84FF` dark); red only for errors and
deleting. Light and dark follow the system. The plain look stays the default.
[Source: src/effects/smooth.blood]({{repo}}/tree/main/src/effects/smooth.blood)

<div class="app-pair">
<figure class="shot"><img src="assets/effects/smooth-weather-light.png" alt="Weather in the Smooth look, light" loading="lazy"><figcaption>Weather, Smooth light.</figcaption></figure>
<figure class="shot"><img src="assets/effects/smooth-tasks-dark.png" alt="Tasks in the Smooth look, dark" loading="lazy"><figcaption>Tasks, Smooth dark.</figcaption></figure>
</div>

<style>.app-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; align-items: start; }
@media (max-width: 720px) { .app-pair { grid-template-columns: 1fr; } }</style>

## Switching it on

One line, in any of three places:

```blood
cell.run_at("Weather", 900.0, 640.0, cell.Theme.system().smooth(), s, now)   // the app, in main
```

```blood
ui.use_look("smooth")      // from a view (a setting in the app); ui.use_look("") goes back
```

```sh
CELL_LOOK=smooth ./weather   # the user, for any app that starts from cell.Theme.system()
```

## What it changes

The app's code stays as it is: the look is applied where boxes are drawn.

| | Smooth |
|---|---|
| The window | a soft wallpaper (made by the host: light mist, lilac, peach and mint fields; dark ink, plum, teal and slate) |
| A big neutral box (a card, a sidebar, a panel) | an island: glass tint (white 60 % light, near-black 58 % dark), 1 pt rim, lit glass surface, soft shadow |
| A small neutral box (a button, a row, a field, a chip) | a well: white 62 % (light) / 7 % (dark), rim, hover and press on a snappy spring |
| A coloured box (the accent button, a selected row) | its own colour, a little see-through |
| A toast or anything placed over the screen | lifted with a shadow, fades in |

The look keeps the app's text colours and accent, so contrast does not depend on the wallpaper.

## Hosts

| Host | |
|---|---|
| Linux GPU | everything above |
| Web | islands, wells, rims and shadows; the wallpaper is not made in the browser yet (a plain background under the glass) |
| Android | the plain look (Android draws its own views) |

The design follows the Smooth design tokens shared with the Bloodwork IDE's Smooth theme, with the generic
colours; the idea of a wallpaper painted once under glass islands comes from smooth's `compose` crate (ideas only).
