# A TSX app, step by step

Bloodcell runs compiled TSX bundles in QuickJS on Linux. The app is written as React-style components with
signals; the runtime turns what it renders into screen operations.

## A small app

```tsx
import { mount, signal, View, Text } from "nsh";
import { Button, Input } from "nsh/base";

function App() {
  const name = signal("");
  const count = signal(0);
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: "#0a0a0a" }}>
      <Text style={{ fontSize: 22, color: "#f2f2f2" }}>{count()}</Text>
      <Input value={name()} placeholder="Your name" onChangeText={(t) => name.set(t)} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button title="−" onPress={() => count.set(count() - 1)} />
        <Button title="+" variant="primary" onPress={() => count.set(count() + 1)} />
      </View>
    </View>
  );
}

mount(App);
```

## Build the bundle

Bloodcell has no TSX compiler of its own yet. Compile with a TSX toolchain that emits calls to the runtime's
compiled-TSX module (`element`, `insert`, `prop`, …), with the module names `nsh`, `nsh:rt`, `nsh/base`,
`nsh/base/plot`, `nsh/desktop` and `nsh/mobile` left as imports.

## Run it

```sh
cell-demos gpu app.js runtime "My App" 480 640
```

## What works

| Feature | Status |
|---|---|
| `View`, `Text`, `Scroll`, `Image`, `TextArea`, `Spinner` | yes |
| Base components | `Input`, `Select`, `Switch`, `Checkbox`, `RadioButton`, `RadioGroup`, `Slider`, `ProgressBar`, `Button`, `Tabs`, `ToggleButton` |
| `onPress`, `onChange`, `onChangeText`, `onLayout` | yes |
| `hoverStyle`, `activeStyle` | background colour |
| signals, effects, `cond`, `each` | yes |
| timers (`setTimeout`, `setInterval`, `requestAnimationFrame`) | yes |
| `Storage`, `Clipboard` | yes |
| application menu bar | yes, drawn in the window |
| keyboard shortcuts | yes (`keymap.bind`) |
| `onSubmit`, `onFocus`, `onBlur`, `onScroll`, hover events | handlers exist; no host sends them |
| `className` / Tailwind classes | no |
| `fetch`, WebSocket | no |
| Android | later |

## Seeing what it did

Calls to features Bloodcell does not have are logged once each ([JS host](api-js-host.html): `__cell.gaps()`).
`__cell.report()` gives a headless summary: the node count, the texts on screen, logs and gaps.
