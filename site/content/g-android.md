# Building for Android

Blood apps written with `cell.Ui` and designer forms both run on Android. This guide takes a package to a phone.

## What you need

| Tool | Version |
|---|---|
| Android SDK | build-tools 35.0.1, platform android-35 (`ANDROID_HOME`) |
| NDK | 28 (`ANDROID_NDK_HOME`) |
| JDK | with `javac` (it builds with `--release 11`) |
| Blood | the compiler, `BLOOD` pointing at it if it is not the default path |
| A phone | arm64, Android 9 (API 28) or newer, USB debugging on |
| or the Android emulator | an x86_64 system image, Android 10 (API 29) or newer |

## From the IDE

Open the package in Bloodwork and use **Project › Deploy › Android APK** to build, or **Run › Run on Android** (or the
**Android** target and F9) to build, install and start it on a connected phone ([Bloodwork › Android](../bloodwork/android.html)). The IDE:

1. Writes an Android package under `.bloodwork/android/blood` in your project:
   - **a form project** (`main_form.form`): the form's generated code, the recipes, the core and the JNI bridge;
   - **a `cell.Ui` app** (any `impl cell.App for T` in the package): your `.blood` files with `pub fn main` taken
     out, Bloodcell's `Ui`, recipes and core, and a bridge that runs `T`'s `view` and `on` for each step.
2. Runs `blood pkg lock` there, then `tools/android/build-apk.sh` with the package id `dev.bloodcell.<name>`, the
   label from the package name and your `assets/` folder.
3. Puts the APK in `.bloodwork/android/apk/bloodcell.apk`.

Add `.bloodwork/` to your `.gitignore`: it holds build output.

## What your code must allow

| Rule | Why |
|---|---|
| keep `ui.` calls (Blood's window package) in `main` only | `main` is left out; the rest goes to the phone |
| the state type can become JSON | it goes to Java between steps; the IDE adds `@derive(std.Json)` to it when it is missing, so its fields must be JSON-friendly types |
| one `impl cell.App` in the package | the IDE uses the first it finds |

## By hand

```sh
CELL_APP_DIR=path/to/android-package \
CELL_APP_ROOT=myapp.jni_step \
CELL_APP_ID=com.example.myapp \
CELL_APP_LABEL="My App" \
CELL_ASSETS=path/to/myapp/assets \
CELL_OUT=build/myapp-android \
tools/android/build-apk.sh
```

Add `CELL_ABI=x86_64` for the Android emulator on a PC (the default is `arm64-v8a`, for phones); the APK then
holds `lib/x86_64/libcell.so`.

The Android package comes from the IDE's generator (`bloodgen_android.generate` for forms,
`bloodgen_android.generate_app` for `cell.Ui` apps). See [Building the APK](p-android-apk.html) for the variables.

## Install and run

```sh
adb install -r .bloodwork/android/apk/bloodcell.apk
adb logcat -s cell
```

The log shows the time of each step: `step 'press 5001': blood 112 us, mount 410 us`.

## The Android emulator

Bloodwork's **Android emulator** target does all of this on the emulator (it starts it, builds for x86_64,
installs with `adb -s emulator-5554`). By hand:

```sh
CELL_ABI=x86_64 CELL_OUT=build/myapp-x64 … tools/android/build-apk.sh
adb -s emulator-5554 install -r build/myapp-x64/bloodcell.apk
```

Blood 0.0.22 has no Android x86_64 target, so for `x86_64` the script builds the app as a `linux-x64` static
library (generic CPU) and links it with the NDK's clang against Android's libc (API 29), with
`tools/android/android_x64_shim.c` for the two glibc-only names Blood's runtime uses. Default emulator images
(Android 11+) cannot run arm64 code, so an arm64 APK does not install there (`INSTALL_FAILED_NO_MATCHING_ABIS`).

## How it looks on the phone

- A `cell.Ui` app is laid out at the phone's screen size in dp.
- A form shows at its designed size, centred; on a screen too small for it, it is scaled down to fit.
- Text is measured with the phone's own font and wraps as the core laid it out.
- Controls are real Android views where Android has one ([Android](android.html)).

## Limits

- TSX apps are **later**.
- `Ui.shortcut` and `Ui.every` do nothing on Android yet.
- Back closes the app; it does not reach your code.
- No storage, sharing or notifications yet.
