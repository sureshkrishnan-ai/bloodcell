# Android

On Android the app's Blood code is built as a native library (`libcell.so`, arm64) and called through JNI; a small
Java **mounter** turns the screen operations into real Android views.

```
Blood app (libcell.so) ──JNI: state + event + screen info in, state + operations + frames out──► Mounter ──► Android views
```


<div class="shots2">
<figure class="shot"><img src="assets/shots/apps/calculator-android.png" width="450" height="819" alt="A Visual Blood calculator: real Android views." loading="lazy"><figcaption>A Visual Blood calculator: real Android views.</figcaption></figure>
<figure class="shot"><img src="assets/shots/apps/showcase-android.png" width="450" height="819" alt="The Showcase example on Android." loading="lazy"><figcaption>The Showcase example on Android.</figcaption></figure>
<figure class="shot"><img src="assets/shots/apps/gallery2-android.png" width="450" height="819" alt="A form with charts, an accordion and a colour picker on Android." loading="lazy"><figcaption>A form with charts, an accordion and a colour picker on Android.</figcaption></figure>
</div>

## What runs on Android today

| | |
|---|---|
| Blood apps written with `cell.Ui` (`impl cell.App`) | yes |
| Designer forms | yes |
| TSX apps | **later** (no JavaScript engine on Android yet) |
| `Ui.shortcut`, `Ui.every` | **not yet**: no shortcuts or ticks reach the app |

## How a step works

1. `MainActivity` keeps the app's state as one line of text (JSON: a form's fields, or a `cell.App`'s state with
   what the `Ui` remembers).
2. On a tap or an edit it calls `Native.step` with the state, the event and the screen information.
3. Blood answers with the new state, the screen operations and, laid out by the core with the phone's font, a
   frame for every element.
4. The `Mounter` makes or updates one Android view per element, by id, and places it at its frame.

Details: [The JNI step](p-android-step.html), [The Mounter](p-android-mounter.html).

## Which views

| Element | Android view |
|---|---|
| `view` | `FrameLayout` (placed by the core's frames) |
| `text` | `TextView`: as many lines as the core's box holds, nested runs as styled spans |
| `input`, `textarea` | `EditText` (single or multi-line; password type when `secure`) |
| `checkbox`, `switch`, `radio` | `CheckBox`, `Switch`, `RadioButton` |
| `slider` | `SeekBar` |
| `progress` | horizontal `ProgressBar` |
| `spinner` | small indeterminate `ProgressBar` |
| `image` (built-in icon) | `IconView` |
| `image` (picture) | `ImageView` |
| `scroll` | `ScrollView` or `HorizontalScrollView` |
| `plot` | `PlotView` (line and donut charts) |
| `web` | `WebView` (JavaScript on; the APK asks for `INTERNET`) |
| `video` | `VideoView` with a `MediaController` |

## Build and run

From Bloodwork: **Project › Deploy › Android APK**, or **Run on Android** (from the command palette, Ctrl+Shift+P) to install and start it on a
connected phone. Or by hand:

```sh
tools/android/build-apk.sh        # Blood -> libcell.so (NDK), javac -> d8 -> aapt2 -> zipalign -> apksigner
adb install -r build/android/bloodcell.apk
```

See [Building for Android](g-android.html) and [Building the APK](p-android-apk.html).

Measured on a Pixel 3 XL (Android 12): a tap costs about 0.1 ms in Blood and 0.4 ms updating the views.

## Status

TSX apps, shortcuts and ticks are **later**; so are system features (storage, sharing, notifications) and the back
button (Android's default: it closes the screen).

## Building the apps

The eight apps of the [Apps gallery](apps.html) build for this platform with one command: `apps/build.sh <app> android` ([source]({{repo}}/tree/main/apps/build.sh)), for example `apps/build.sh weather android`.
