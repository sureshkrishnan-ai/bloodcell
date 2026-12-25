# Performance

## Measured

| | Number |
|---|---|
| Linux app size | about 1.5 MB plus the shared wgpu-native library (9 MB) |
| Android APK | under 200 KB |
| Android tap | about 0.1 ms in Blood, 0.4 ms updating the views (Pixel 3 XL) |
| TSX key press, QuickJS | about 1 ms of JavaScript (a calculator app) |
| TSX key press, blood-js | about 140 ms |

## Where time goes in a Blood app

| Step | Cost grows with |
|---|---|
| `view` | the number of components you write |
| `Tree.sync` | the number of elements on the screen (every one is compared) |
| layout | runs only when something changed; grows with elements and text |
| drawing | every element, every frame |

## Keeping it small

- **Fewer elements.** A list of 200 rows is about 800 elements. Page long data ([Lists](g-lists.html)).
- **Stable ids.** Put components that come and go near the end of the view, so the ids before them do not shift.
- **Cheap views.** `view` runs after every event. Work out heavy values in `on` and store them, rather than
  recomputing them in every `view`.
- **Pictures** are decoded once per run; keep big files small.
- **Text** is measured with a table, so long text costs little, but wrapping very long paragraphs is still per
  word.

## TSX apps

Only changed elements are sent (signals track them), so the core does no diff. Keep effects narrow: an effect that
reads a large signal re-runs on every change of it.

## Android

The whole form state is sent as JSON and the whole screen comes back each step; the Mounter keeps views by id and
updates only what differs. A form with hundreds of controls costs more per tap; split it.

## Measuring

- TSX: `__cell.bench(prefix, n)` times n presses of an element by `testID`.
- Android: `adb logcat -s cell` shows the Blood and mount time of every step.
