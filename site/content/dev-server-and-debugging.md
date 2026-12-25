# Dev loop and debugging

## The loop today

Edit, then build and run again. In Bloodwork, Run (F9) builds and starts the app; Android and Web are in the Run
menu ([Running and debugging](../bloodwork/debugging.html)). By hand:

```sh
blood check                      # seconds: types only
BLOOD_CPU=generic blood run
```

TSX apps: `tools/build-tsx.sh apps/my-app`, then `cell-demos gpu apps/my-app/app.js runtime "My app" 480 640`.

## Seeing what the app did

- **Operations.** Every screen is a list of operations; write the view into a fresh `cell.Ui` and print
  `u.ops.ops()` to see exactly what it sends ([Debugging](g-debugging.html)).
- **TSX console.** `console.log` lines are kept by the runtime; set `__cellEchoConsole` to print them.
- **Android.** `adb logcat -s cell` shows each step's time and errors from the Blood side.
- **The debugger.** Bloodwork's debugger stops at breakpoints in Blood code (variable values are not shown yet).

Common problems and fixes are on [Debugging](g-debugging.html): presses that do nothing, fields that lose text,
pictures that do not show.

## Not yet

- A dev server that rebuilds on save and reloads the running app with its state.
- Hot module replacement for TSX.
- An error overlay in the app; source maps for TSX stack traces.
- "Where is this element written": clicking an element to jump to its code.
