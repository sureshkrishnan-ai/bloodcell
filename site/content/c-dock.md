# Dock

An editor's panels: groups of tabs side by side. Drag a tab onto another group to move it there, or to the left or
right edge to split it off into a new group; a tap opens a tab.

See it live in the [Gallery](gallery.html) (Dock).

```blood
fn view(s: Self, mut ui: cell.Ui) {
    ui.dock("dock", s.layout, 380.0, |tab, mut ui| {
        ui.col(cell.Layout { pad: 12.0 }) { mut ui => ui.label("The ${tab} panel") }
    })
}
fn on(mut s: Self, e: cell.Event) {
    if e.changed("dock") { s.layout = e.text.clone() }
}
```

## Signature

```blood
pub fn Ui.dock(mut u: Ui, key: str, layout: str, height: f32, body: |str, mut Ui| -> ())
```

| Argument | Meaning |
|---|---|
| `layout` | groups split by `|`, tabs by `,`, `*` marks a group's open tab: `"*Files,Search|*Editor,Preview"` |
| `height` | points tall; `-1`: the room left |
| `body(tab, mut ui)` | writes the open tab's content, once per group, with the tab's name |

## Events

| Event | Details |
|---|---|
| `e.changed(key)` | a tab moved or was opened: the new layout in `e.text` (store it and pass it back) |

Save the layout string with your settings to keep the panels as people left them.

## Helpers

`cell.dock_groups(layout)`, `cell.dock_active(layout, g)`, `cell.dock_open(layout, g, t)` and
`cell.dock_move(layout, g, t, to)` read and change a layout from code.

## In Bloodwork

Also on Bloodwork's Tool Palette: **DockPanel** on the Layout page ([Bloodwork › Layout › DockPanel](../bloodwork/palette-layout.html#dockpanel)). Its properties, events and form fields are there.

## Limits

- At most three groups, side by side only (no groups above and below, no floating panels).
- Groups share the width equally; no handles between them.
- No closing tabs from the tab (change the layout from code).
