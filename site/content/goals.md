# Goals and design

What Bloodcell is for, and the choices that follow from it.

## One description, every screen

An app describes its screen; it never draws. The description is a list of [screen operations](operations.html):
create an element, set a prop, set a style key, attach it. A core written in Blood keeps those elements as a
[retained tree](retained-tree.html), lays them out with React Native's flexbox rules, and hands finished boxes to a
**host** per platform. So:

- an app looks the same on every platform, because layout happens once, in the core;
- a host is small: it shows boxes and reports input, it never measures or arranges;
- a new platform is a new host, not a new toolkit ([Writing a host](p-new-host.html)).

## Native code, no runtime by default

A Blood app is compiled to native code with the core linked in. There is no virtual machine, no garbage collector
and no JavaScript unless the app is written in TSX. The Calculator measured on the [Performance numbers](perf.html)
page shows the result: a small binary that starts in a fraction of the time a JavaScript app needs.

## Three ways in, one engine

| Way | For |
|---|---|
| Blood with `cell.Ui` | new apps; the smallest and fastest |
| Forms in the Bloodwork designer | rapid, Delphi-style apps with handlers in Blood |
| TSX | apps and teams that already write React-style components |

All three produce the same operations, so they share every component, host and tool
([Three ways to write an app](three-ways.html)).

## The look belongs to the app

Components come with a plain, modern default look (dark by default, a light theme too) but no platform imitation:
colours come from [`cell.Theme`](api-theme.html), every element takes React Native style keys, and
[utility classes](tailwind.html) cover quick styling. On Android, elements become real Android views placed where
the core says, so text input, the keyboard and scrolling are the platform's own.

## Honest about what is missing

Every page says what works today. Things that are planned are marked **Not yet**, and the
[Roadmap and gaps](roadmap.html) page lists them in one place. A feature is "done" when it works on a host and
is shown in the [Gallery](gallery.html) or an example.

## How additions are judged

1. It must work through the operations, so every host can show it (or show a clear placeholder).
2. Layout stays in the core. A host never decides sizes.
3. It must have a live demo in the Gallery and a page in these docs.
4. Prefer a small, general piece (a prop, a style key, a recipe) over a large special one.
5. Measure: a change that makes the Calculator slower or bigger needs a reason.

The [Architecture](architecture.html) page shows the layers and what is still missing.
