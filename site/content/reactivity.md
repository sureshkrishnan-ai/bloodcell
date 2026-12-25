# Reactivity

How a change of data reaches the screen. Blood apps and TSX apps do it differently; both end in the same
[retained tree](retained-tree.html), which changes only the elements that differ.

## Blood: state in, screen out

A Blood app is a struct (the state), a `view` that writes the screen from it, and an `on` that changes it for each
event. After every event Bloodcell calls `view` again and the core diffs the result
([The app loop](app-loop.html)).

```blood
pub struct Cart {
    items: Vec<str> = Vec.new<str>()
    prices: Vec<f64> = Vec.new<f64>()
    draft: str = ""
}

fn cart_total(s: Cart) -> f64 {
    let t = 0.0
    for p in s.prices { t = t + p }
    t
}

impl cell.App for Cart {
    fn view(s: Self, mut ui: cell.Ui) {
        ui.col(cell.Layout { gap: 10.0, pad: 20.0 }) { mut ui =>
            ui.title("${s.items.len()} items, ${cart_total(s)} total")
            for i in 0..s.items.len() { ui.label(s.items[i]) }
            ui.row(cell.Layout { gap: 8.0 }) { mut ui =>
                ui.text_box("draft", s.draft, "Item")
                ui.primary("add", "Add 2.50")
            }
        }
    }
    fn on(mut s: Self, e: cell.Event) {
        if e.changed("draft") { s.draft = e.text.clone() }
        if e.pressed("add") && s.draft != "" {
            s.items.push(s.draft.clone())
            s.prices.push(2.5)
            s.draft = ""
        }
    }
}
```

| React idea | In Blood |
|---|---|
| state | the struct's fields |
| computed / derived value | a plain function of the state (`cart_total`), called in `view` |
| effect | code in `on` after the state changed; timers with [`Ui.every`](api-shortcuts-timers.html) |
| batch | everything `on` does for one event becomes one screen |
| context | pass values down as function arguments |

Rules: keep **all** data in the state, never in the `Ui`; `view` must not change anything; the same state must give
the same screen. A component the user types into keeps its text only if `on` stores it (`e.changed`), otherwise
the next screen writes the old value back.

## TSX: signals

TSX apps use fine-grained signals. A component runs once; a signal read inside a function child or a prop
function re-runs just that part when the signal changes.

```tsx
import { signal, computed, effect, batch, untracked, cleanup, context } from "nsh";

const count = signal(0);
const double = computed(() => count() * 2);
effect(() => console.log("count is", count()));   // runs now and after each change

batch(() => { count.set(1); count.set(2); });     // one update, not two
const seen = untracked(() => count());             // read without subscribing
cleanup(() => { /* runs when the owner goes away */ });

const Theme = context("dark");                     // <Theme.Provider value="light"> ... </Theme.Provider>
```

| API | Works |
|---|---|
| `signal`, `computed`, `effect`, `batch`, `untracked`, `cleanup` | yes |
| `context` with `.Provider` | yes |
| `root` (an owner of your own) | yes |
| timers, `requestAnimationFrame` | yes, driven by the host's clock |

## Not yet

- `resource` (async data with loading and error states): use a signal and set it when the promise settles.
- Error boundaries.
- In Blood, partial re-runs: the whole `view` runs each time (fast in practice; see [Performance](g-performance.html)).
