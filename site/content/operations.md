# Screen operations

Every Bloodcell app, whether it is written in TSX or in Blood, describes its screen as **operations**: short lines
of text that create elements, put them in their parents, and set their text, props and styles. The core applies
them to its element tree, lays the tree out, and the host shows it. This page is the specification of that format,
**version 1**.

```
TSX app  ──(QuickJS + runtime/core.js)──┐
                                         ├──► operations ──► core: tree · layout ──► host: Linux GPU · Android views
Blood app ─(cell.Ui / form recipes)───────┘
```

## Lines

One operation per line. Fields are separated by a tab. In text fields a backslash escapes: `\t` tab, `\n` new line,
`\\` backslash. Unknown operations are ignored, so a newer app still runs on an older host.

| Operation | Fields | Meaning |
|---|---|---|
| `V` | version | The format version (`1`). Optional; first when present. |
| `M` | `dark` \| `light` | The colour scheme the app draws for. |
| `c` | id, tag | Create element `id` (replacing whatever had that id). |
| `a` | parent, child, before | Put `child` into `parent` before `before` (0: at the end). A child is first taken out of where it was. |
| `d` | id | Take `id` out of its parent (it can be put back). |
| `r` | id | Remove `id` and everything under it. |
| `t` | id, text | The text of a `#text` element. |
| `p` | id, name, value | Set a prop. |
| `P` | id, name | Remove a prop. |
| `y` | id, group, key, value | Set a style key. Group `s` is the style, `h` while hovered, `a` while pressed, `c` a scroll view's content style. |
| `Y` | id, group, key | Remove a style key. |
| `R` | id | The root element: the window's content. |
| `K` | key, key, … | The keyboard shortcuts the app listens for (`mod+s`, `escape`, `f5`, …). |
| `Q` | 0 | The app asks to close (Linux: the window closes; Android: the screen finishes). |

Ids are numbers chosen by the app; 0 means "none". An app may describe its whole screen again after every event:
the core compares it with the tree it shows and applies only the differences (`Tree.sync`).

## Elements

| Tag | Is |
|---|---|
| `view` | A box: a column, or a row with `flexDirection: row`. |
| `text` | Text: its `#text` children, and nested `text` runs with their own style. |
| `#text` | A piece of text (set with `t`). |
| `input` | A one-line text field. Props `value`, `placeholder`, `secure`. |
| `textarea` | Several lines of text. Props `value`, `placeholder`. |
| `image` | A built-in icon (`cell:star`), an SVG icon, or a picture (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp`). Prop `src`; pictures also `resizeMode`. |
| `scroll` | A scroll view: vertical, or horizontal with prop `horizontal` = `true`. Its content style is group `c`. |
| `checkbox`, `switch`, `radio` | Native toggles. Prop `checked` (`true` / `false`). |
| `slider` | A slider. Props `value`, `min`, `max`. |
| `progress` | A bar. Prop `value` (0…1, between `min` and `max`). |
| `spinner` | A busy indicator. |
| `plot` | A chart drawn from the prop `$paint` (strokes in a 0…10000 box). |
| `web` | A web page. Prop `src` (a URL or `asset:/page.html`). Linux shows its children (a placeholder). |
| `video` | A video with controls. Prop `src`. Linux shows its children (a placeholder). |
| `overlay` | Laid out and drawn like a `view`. |
| `#slot` | An empty marker where conditional children go; takes no space. |

`text`, `input`, `textarea`, `image`, `plot` and the native widgets draw their own inside: children under them are
not laid out.

## Props the host reads

| Prop | On | Meaning |
|---|---|---|
| `$press` | any | `1`: the element can be pressed; a press reports its id. |
| `$edit` | `input`, `textarea`, `slider` | `1`: typing (or moving) reports the element's id and its new text. |
| `$layout` | any | `1`: the host reports the element's box after layout (TSX `onLayout`, Linux). |
| `value`, `placeholder` | `input`, `textarea` | The text, and the grey hint when empty. |
| `secure` | `input` | `true`: a password field. |
| `checked` | toggles | `true` or `1`: on. |
| `min`, `max`, `value` | `slider`, `progress` | The range and the value. |
| `disabled` | toggles, `slider`, `progress` | `true`: drawn faded, presses ignored. |
| `src` | `image` | Which icon or picture. |
| `resizeMode` | `image` | `contain`, `cover`, `stretch`. |
| `horizontal` | `scroll` | `true`: scrolls sideways. |
| `visible` | any | `false`: not shown, takes no space. |
| `$paint` | `plot` | The strokes. |

## Style keys

Style keys use React Native's names and rules; numbers are points (`12` or `12px`), `%` is a share of the parent.

| Area | Keys |
|---|---|
| Flex | `flexDirection` (`column`, `row`), `justifyContent` (`flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly`), `alignItems`, `alignSelf` (`stretch`, `flex-start`, `center`, `flex-end`), `flex`, `flexGrow`, `flexShrink`, `flexBasis`, `flexWrap`, `gap`, `rowGap`, `columnGap` |
| Size | `width`, `height`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight` |
| Spacing | `padding`, `paddingTop`/`Right`/`Bottom`/`Left`, `paddingHorizontal`/`Vertical`, the same for `margin` |
| Position | `position` (`absolute`), `left`, `top`, `right`, `bottom`, `display` (`none`) |
| Look | `backgroundColor` (or `backgroundImage`: a gradient's first colour), `borderRadius`, `borderWidth`, `borderColor`, `opacity`, `boxShadow` (blur only), `tintColor` |
| Text | `color`, `fontSize`, `fontWeight` (`400`, `600`, `bold`), `textAlign` |

Every key with its values: [Style keys](api-style.html). As in React Native: a view is a column unless it says row; `alignItems` defaults to `stretch`; `flexShrink`
defaults to 0; `flex: n` means grow `n`, shrink 1 and basis 0.

## Events

Hosts report what the user does by element id:

| Event | Sent when | Hosts |
|---|---|---|
| press | an element with `$press` is clicked or tapped | Linux, Android |
| edit | the text of an `input` or `textarea` with `$edit` changes, or a `slider` moves | Linux, Android |
| layout | an element with `$layout` gets a new box | Linux (TSX apps) |
| key | a shortcut listed with `K` is pressed | Linux |
| resize | the window size, once at start | Linux (TSX apps) |

A Blood app sees these as [cell.Event](api-event.html)s; a TSX app as `onPress`, `onChangeText`, `onLayout`.

## More

- How ids are numbered in Blood screens: [Ids and parts](ids-and-parts.html).
- How a full screen becomes a few changes: [The retained tree](retained-tree.html).
- Writing a host that reads this format: [Writing a host](p-new-host.html).
