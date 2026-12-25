# Components: Blood and TSX

A component is a piece of screen you can reuse. In Blood it is a function that writes into a `cell.Ui`; in TSX it is
a function that returns elements.

## Elements

Everything on the screen is made of a few elements the core knows: `view` (a box), `text`, `input`, `textarea`,
`image`, `scroll`, `checkbox`, `radio`, `switch`, `slider`, `progress`, `spinner`, `plot`, `web`, `video`. The
components on the [Components](components.html) pages are recipes that combine these elements with styles.

## In Blood

A component is a plain function taking `mut ui: cell.Ui` and the values it shows:

```blood
fn price_row(mut ui: cell.Ui, name: str, price: f64, key: str) {
    ui.row(cell.Layout { gap: 8.0, align: "center" }) { mut ui =>
        ui.label(name)
        ui.spacer()
        ui.label("${price}")
        ui.button(key, "Buy")
    }
}

fn view(s: Self, mut ui: cell.Ui) {
    ui.col(cell.Layout { gap: 6.0, pad: 16.0 }) { mut ui =>
        for i in 0..s.names.len() { price_row(mut ui, s.names[i], s.prices[i], "buy${i}") }
    }
}
```

| Idea | In Blood |
|---|---|
| props | the function's arguments |
| children | a closure argument `body: \|mut cell.Ui\| -> ()` that you call inside the component |
| state | fields of your app's struct; the component reads them as arguments |
| events | the component's keys; your app's `on` matches them (`e.pressed("buy3")`) |
| conditional parts | `if` and `match` around calls |
| lists | `for` loops; give each item its own key |

A component with a body:

```blood
fn section(mut ui: cell.Ui, title: str, body: |mut cell.Ui| -> ()) {
    ui.col(cell.Layout { gap: 8.0 }) { mut ui =>
        ui.caption(title)
        ui.card(body)
    }
}
```

What runs again: **the whole `view`**, after every event. That is cheap because the core compares the new screen
with the [retained tree](retained-tree.html) and changes only what differs. See [Your own components](g-custom.html).

## In TSX

TSX components run **once**; what changes later are the signals they read ([Reactivity](reactivity.html)).

```tsx
import { mount, signal, View, Text } from "nsh";
import { Button } from "nsh/base";

function PriceRow(props: { name: string; price: number; onBuy: () => void }) {
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      <Text>{props.name}</Text>
      <View style={{ flex: 1 }} />
      <Text>{props.price.toFixed(2)}</Text>
      <Button title="Buy" onPress={props.onBuy} />
    </View>
  );
}

function App() {
  const bought = signal(0);
  return (
    <View style={{ padding: 16, gap: 6 }}>
      <Text>{() => `${bought()} bought`}</Text>
      <PriceRow name="Tea" price={2.5} onBuy={() => bought.set(bought() + 1)} />
    </View>
  );
}
mount(App);
```

| Idea | In TSX |
|---|---|
| props | the object passed to the function |
| children | `props.children` |
| control flow | `{cond() ? <A/> : <B/>}` and `{items().map(...)}`; the compiler turns them into the runtime's `cond` and `each` |
| refs | `ref={(el) => ...}` |
| spreading props | `<View {...rest} />` (the runtime's `spread`) |
| mounting | `mount(App)` sets the root element |

The module names (`nsh`, `nsh/base`, ...) are the runtime's import names, kept so existing TSX code runs
unchanged ([Writing apps in TSX](tsx.html)).

## Not yet

- Error boundaries (an error in a component is logged, the screen keeps what it had).
- Blood components with their own private state: keep the state in the app struct and pass it in.
- A TSX compiler of Bloodcell's own; bundles come from Bun today (`tools/build-tsx.sh`).
