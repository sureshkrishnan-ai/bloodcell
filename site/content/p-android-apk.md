# Building the APK

`tools/android/build-apk.sh` packages a Blood app as an APK without Gradle.

## Steps

| Step | Tool | Makes |
|---|---|---|
| 1 | `blood build ROOT --release --emit cdylib --target android-arm64` (with `BLOOD_CPU=generic`) | `lib/arm64-v8a/libcell.so` |
| 2 | `javac --release 11` | classes from `platforms/android/java` |
| 3 | `d8 --min-api 28` | `classes.dex` |
| 4 | `aapt2 link` with `--rename-manifest-package` | `base.apk` with the manifest and label |
| 5 | Python `zipfile` | adds `classes.dex`, `lib/` and `assets/` |
| 6 | `zipalign -f 4` | `aligned.apk` |
| 7 | `apksigner` | `bloodcell.apk`, signed |

## Settings

| Variable | Default |
|---|---|
| `ANDROID_HOME` | `$ANDROID_SDK_ROOT`, else `~/Android/Sdk` |
| `ANDROID_NDK_HOME` | `$ANDROID_HOME/ndk/28.2.13676358` |
| `BLOOD` | `blood` on `PATH` |
| `CELL_APP_DIR` | `platforms/android/blood` |
| `CELL_APP_ROOT` | `cell_android.jni_step` |
| `CELL_APP_ID` | `dev.bloodcell.<namespace>` from `CELL_APP_ROOT` (`calculator.jni_step` → `dev.bloodcell.calculator`), so each app installs beside the others |
| `CELL_APP_LABEL` | `Bloodcell` |
| `CELL_ASSETS` | none |
| `CELL_ABI` | `arm64-v8a` (phones); `x86_64` for the Android emulator (see [Building for Android](g-android.html)) |
| `CELL_OUT` | `build/android` |
| `CELL_KEYSTORE` | `~/.android/bloodcell-debug.keystore` (made on first use, password `android`) |

## The manifest

`platforms/android/AndroidManifest.xml`: min SDK 28, target 31, one activity (`.MainActivity`, launcher), no
action bar, native libraries extracted, orientation and size changes handled without a restart.

## Output

```
build/android/bloodcell.apk
build/android/apk/lib/arm64-v8a/libcell.so
```

## Notes

- arm64 only.
- The debug key is for testing. Use your own key (`CELL_KEYSTORE`) for anything you give to others.
- The default `CELL_APP_DIR` is an early counter proof that writes an older operation format; build your own form
  package instead ([Building for Android](g-android.html)).
