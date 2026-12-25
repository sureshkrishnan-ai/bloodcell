# Bloodcell on Android (NSH's way: real Android views)

```
 Blood app (libcell.so, android-arm64)  --one JNI call per step: state + event in, state + screen operations out-->
 Java (MainActivity holds the state bytes; Mounter applies the operations to real Android views by id)
```

* `blood/app.blood`: the app in Blood (state, view as operations, what a press does); `blood/bridge.blood`: the JNI
  entry `Java_dev_bloodcell_Native_step`, via `blood/jni.blood` (Blood's pkg/jni, MIT, copied: only a local package
  may hold std.Unsafe). No C of ours.
* `java/dev/bloodcell/`: `Native` (loads libcell.so), `MainActivity`, `Mounter` (views: col/row = LinearLayout,
  text/button = TextView, styles via GradientDrawable; the same idea as NSH's Mounter.java).
* Build: `tools/android/build-apk.sh` (Blood -> .so with NDK 28; javac -> d8 -> aapt2 -> zipalign -> apksigner with a
  local debug key, ~/.android/bloodcell-debug.keystore). `adb install -r build/android/bloodcell.apk`.

2026-12-23, Pixel 3 XL (Android 12): APK 98.8 KB; a tap = ~0.1 ms in Blood + ~0.4 ms mounting; 77 MB PSS.
Next: the Bloodwork IDE's forms generate this (and the Linux GPU host) from the same Blood code.
