# The app loop

A Bloodcell app is three things: state, a view of it, and what each event does to it. The loop is the same for
every app kind.

```
        ┌────────────── state ──────────────┐
        ▼                                   │
   view(state, ui) ──► operations ──► Tree.sync ──► layout ──► draw
                                                          │
   on(state, event) ◄── Event ◄── event_of_press/edit ◄── press / edit (element id)
```

## One turn

1. The host reports a press or an edit with an **element id**, a bound shortcut, or a timer tick. (A changed
   window size writes the screen again at the new size without calling `on`.)
2. The `Ui` of the screen on display turns the id into an [Event](api-event.html) with your key.
3. `on` changes the state. (Some presses, like opening a drop-down, are handled by the `Ui` and skip this.)
4. A fresh `Ui` runs `view` on the new state: the **whole screen** is written again as operations.
5. [Tree.sync](api-tree-sync.html) compares it with the tree on display and applies only what changed.
6. When the tree changed, the core lays it out again; the host draws it.

## Why the whole screen

Writing the whole screen from the state keeps the app simple: there is no "update this label" code, and the screen
can never disagree with the state. The diff keeps it cheap.

## What the `Ui` remembers

Between screens the `Ui` carries a little state of its own, so yours holds only your values:

| Kept | For |
|---|---|
| open drop-downs, menus and date pickers | select, menu, date picker |
| the month shown, by key | calendar, date picker |
| the open rows, by key | tree |

## Controlled components

Fields, check boxes and the rest show exactly what you pass. A text box whose `e.text` you do not store goes back
to the old text on the next screen; a switch you do not flip stays where it was.

## Forms

A designer form runs the same loop: its view is `ui.screen(s.ops())`, and its `on` hands raw ids to the generated
`press` and `edit`, which set the form's fields and call your handlers.

## On Android

Android runs one step per event through JNI: the state goes to Blood as text, the new state and the screen come
back ([The JNI step](p-android-step.html)).
