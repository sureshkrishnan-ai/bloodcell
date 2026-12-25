# Runtime module

The main module TSX apps import (named `nsh`, the name compiled bundles use).

## Reactivity

| Export | Is |
|---|---|
| `signal(value)` | a value: call it to read, `.set(v)` to write |
| `computed(fn)` | a value worked out from others |
| `effect(fn)` | runs now and again when what it read changes |
| `batch(fn)` | several changes, one update |
| `untracked(fn)` | reads without subscribing |
| `cleanup(fn)` | runs when the current owner goes |
| `context(default)` | a value passed down the tree |

```tsx
import { signal } from "nsh";

const count = signal(0);
<Text>{count()}</Text>
<Button title="+" onPress={() => count.set(count() + 1)} />
```

## Mounting

```tsx
import { mount } from "nsh";
mount(App);
```

`mount(App, props)` renders `App` into the window under the menu bar (when the app set one) and returns a
function that removes it.

## Elements

| Export | Element |
|---|---|
| `View` | `view` |
| `Text` | `text` |
| `Scroll` | `scroll` |
| `Image` | `image` |
| `Overlay` | `overlay` (laid out like a view) |
| `TextArea` | `textarea`: `onChangeText` gets the whole text |
| `Spinner`, `ActivityIndicator` | `spinner` |

## Props every element takes

| Prop | Becomes |
|---|---|
| `style`, `hoverStyle`, `activeStyle`, `contentStyle` | style groups `s`, `h`, `a`, `c` |
| `onPress`, `onLongPress` | `$press` |
| `onChange`, `onChangeText`, `onSubmit` | `$edit` |
| `onLayout` | `$layout` |
| `value`, `placeholder`, `src` (`source`), `secure` (`secureTextEntry`), `checked`, `min`, `max`, `disabled`, `horizontal`, `visible`, `resizeMode`, `numberOfLines` | props |
| `ref` | a function that gets the element's ref |
| `testID` | kept for `__cell.bench` |

## Also exported

[Environment](api-tsx-env.html), [Storage and Clipboard](api-tsx-storage.html), [keymap and Keyboard](api-tsx-keymap.html),
`host` (always unavailable), `createAnimatedValue` (jumps to its target: no frames), `report`.
