# Three-state check box

A [check box](c-check.html) that can also be **mixed**: a filled box with − for "some of these". Used for a
"Select all" over a group.

See it live in the [Gallery](gallery.html) (Checkbox).

```blood
fn all_state(s: CCheck3) -> i64 { if s.cheese && s.olives { 1 } else if s.cheese || s.olives { 2 } else { 0 } }

fn view(s: Self, mut ui: cell.Ui) {
    ui.check3("all", "All toppings", all_state(s))
    ui.check("cheese", "Cheese", s.cheese)
    ui.check("olives", "Olives", s.olives)
}
fn on(mut s: Self, e: cell.Event) {
    if e.pressed("all") { let on = cell.check3_next(all_state(s)) == 1; s.cheese = on; s.olives = on }
    if e.pressed("cheese") { s.cheese = !s.cheese }
    if e.pressed("olives") { s.olives = !s.olives }
}
```

## Signature

```blood
pub fn Ui.check3(mut u: Ui, key: str, caption: str, state: i64)
```

| `state` | Shows |
|---|---|
| `0` | off |
| `1` | on (✓) |
| `2` | mixed (−) |

## Events

| Event | Details |
|---|---|
| `e.pressed(key)` | a press; `cell.check3_next(state)` is the state after it (on goes off; off and mixed go on) |

The box shows what you pass: work the state out from the items it stands for, as above.

## In Bloodwork

Also on Bloodwork's Tool Palette: **TriStateCheckBox** on the Inputs page ([Bloodwork › Inputs › TriStateCheckBox](../bloodwork/palette-inputs.html#tristatecheckbox)). Its properties, events and form fields are there.

## Limits

- No "mixed" press cycle (a press never sets mixed; that state only comes from the items).
