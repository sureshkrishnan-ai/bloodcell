# Three ways to write an app

| | Blood code | Designer form | TSX |
|---|---|---|---|
| You write | `impl cell.App` with `view` and `on` | a `.form` in the designer, handlers in Blood | components with signals |
| Screen | rows and columns (`cell.Ui`) | controls at fixed positions | React Native-style elements |
| Events | `e.pressed(key)`, `e.changed`, `e.chosen` | `on_click`, `on_change`, `on_toggle`, `on_choose` handlers | `onPress`, `onChangeText`, `onLayout` |
| State | your struct | the form's fields + `frmMain.data` | signals |
| Linux | yes | yes | yes (QuickJS) |
| Windows, macOS | builds, not yet run | builds, not yet run | later |
| Web (wasm) | yes | yes | later |
| Android | yes | yes | later |
| iOS | builds on a Mac | builds on a Mac | later |
| Terminal (batatui) | being built | TUI forms, being built | — |
| Size | smallest | small | the bundle plus QuickJS |

## Blood code

Best for apps that grow: a screen is a function of the state, and layout follows content.

```blood
ui.row(cell.Layout { gap: 8.0 }) { mut ui =>
    ui.button("minus", "−")
    ui.primary("plus", "+")
}
```

Start with [Your first app](first-app.html).

## Designer form

Best for fixed screens made quickly: place controls, double-click an event, write the handler.

```blood
/// btn_plus.on_click
fn btn_plus_click(mut frmMain: MainForm) {
    frmMain.data.count = frmMain.data.count + 1
    frmMain.lbl_count = "${frmMain.data.count}"
}
```

Start with [Forms with the designer](../bloodwork/forms-quick.html).

## TSX

Best for apps that already exist as TSX or for teams that know React.

```tsx
<View style={{ flexDirection: "row", gap: 8 }}>
  <Button title="−" onPress={() => count.set(count() - 1)} />
  <Button title="+" variant="primary" onPress={() => count.set(count() + 1)} />
</View>
```

Start with [Writing TSX apps](g-tsx.html).

## Mixing

All three end as [screen operations](operations.html). A form runs as a `cell.App`; a Blood app can show
ready-made operations with [Ui.screen](api-ui-screen.html).
