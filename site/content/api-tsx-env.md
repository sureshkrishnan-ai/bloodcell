# Environment

What a TSX app can ask about where it runs. Exported by the runtime's main module.

| Export | Returns |
|---|---|
| `windowSize()` | `{ width, height }`: the window under the menu bar (27 points less when the app set a menu) |
| `colorScheme()` | `"dark"` or `"light"` |
| `setColorScheme(s)` | changes it (`"dark"` or `"light"`) |
| `platform` | `{ name: "linux", os: "linux", idiom, formFactor, desktop: true, mobile, web: false, terminal: false, touch, select(map) }` |
| `appInfo()` | `{ id, name, version, build, development }` from the bundle's setup |
| `safeArea()`, `safeAreaInsets()` | all zeros |
| `keyboardFrame()` | `{ height: 0, duration: 0 }` |
| `reduceMotion()` | `false` |

`windowSize()` and `colorScheme()` are signals: read them in a component or effect and it updates when they
change.

## platform.select

```tsx
const pad = platform.select({ linux: 12, default: 16 });
```

Picks `linux`, then `desktop`, then `default`.

## Form factor

`platform.idiom` and `platform.formFactor` are `"desktop"`, `"phone"` or `"tablet"`, from `CELL_FORMFACTOR`
(default `desktop`). `mobile` and `touch` are true for phone and tablet.

## Limits

- The window size is sent once at start; resizing the window does not update `windowSize()` yet.
- The scheme is read once at start.
- No locale, font scale, pixel ratio, network or app lifecycle yet.
