#!/bin/sh
# Bloodcell Android APK: a Blood app as libcell.so + the Java mounter, packaged without Gradle.
#   tools/android/build-apk.sh                                   the counter proof -> build/android/bloodcell.apk
#   CELL_APP_DIR=<blood package> CELL_APP_ROOT=<ns>.jni_step CELL_APP_ID=dev.bloodcell.calc CELL_APP_LABEL=Calculator \
#   CELL_OUT=<dir> [CELL_ASSETS=<folder>] tools/android/build-apk.sh   any app (Bloodwork IDE's Android build uses this)
#   CELL_APP_ID defaults to dev.bloodcell.<namespace of CELL_APP_ROOT>, so every app installs beside the others
#   CELL_ABI=arm64-v8a (default: phones) | x86_64 (the Android emulator on a PC)
# Needs: JDK (javac), Android SDK build-tools 35.0.1 + platform android-35, NDK 28 (for the Blood build).
set -e
here="$(cd "$(dirname "$0")/../.." && pwd)"
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}
bt=$sdk/build-tools/35.0.1
jar=$sdk/platforms/android-35/android.jar
ndk=${ANDROID_NDK_HOME:-$sdk/ndk/28.2.13676358}
blood=${BLOOD:-blood}
out=${CELL_OUT:-$here/build/android}
app=$here/platforms/android
blood_dir=${CELL_APP_DIR:-$app/blood}
root=${CELL_APP_ROOT:-cell_android.jni_step}
# each app its own Android id (else installing one replaces the other): CELL_APP_ID, else dev.bloodcell.<name>
# from the root's namespace (calculator.jni_step -> dev.bloodcell.calculator)
ns=$(echo "${root%%.*}" | tr 'A-Z' 'a-z' | sed 's/[^a-z0-9_]//g')
case "$ns" in ""|[0-9_]*) ns="app$ns" ;; esac
app_id=${CELL_APP_ID:-dev.bloodcell.$ns}
label=${CELL_APP_LABEL:-Bloodcell}
abi=${CELL_ABI:-arm64-v8a}
case "$abi" in arm64-v8a|x86_64) ;; *) echo "build-apk.sh: CELL_ABI must be arm64-v8a or x86_64" >&2; exit 2 ;; esac
rm -rf "$out" && mkdir -p "$out/classes" "$out/apk/lib/$abi"
# the app's pictures and other files ("asset:/name.png"): CELL_ASSETS=<folder> goes in the APK's assets/
if [ -n "$CELL_ASSETS" ] && [ -d "$CELL_ASSETS" ]; then cp -r "$CELL_ASSETS" "$out/apk/assets"; fi

lib="$out/apk/lib/$abi/libcell.so"
if [ "$abi" = arm64-v8a ]; then
echo "== Blood app -> libcell.so (android-arm64)"
# BLOOD_CC is for desktop builds (a wgpu wrapper): the Android build uses the NDK's clang (or CELL_ANDROID_CC)
( cd "$blood_dir" && unset BLOOD_CC && if [ -n "$CELL_ANDROID_CC" ]; then export BLOOD_CC="$CELL_ANDROID_CC"; fi && ANDROID_NDK_HOME=$ndk BLOOD_CPU=generic "$blood" build "$root" --release --emit cdylib --target android-arm64 -o "$lib" )
else
# Blood 0.0.22 has no android-x86_64 target. Its linux-x64 code uses only plain libc calls, so the app is built
# as a linux-x64 static library (generic x86-64 CPU) and linked by the NDK's clang against Android's libc
# (API 29+: ELF TLS); android_x64_shim.c maps the two glibc-only names it needs.
echo "== Blood app -> libcell.so (x86_64: linux-x64 objects linked for Android)"
( cd "$blood_dir" && unset BLOOD_CC && BLOOD_CPU=generic "$blood" build "$root" --release --emit staticlib --target linux-x64 -o "$out/libcell-x64.a" )
cc=$(ls "$ndk"/toolchains/llvm/prebuilt/*/bin/clang | head -1)
"$cc" --target=x86_64-linux-android29 -shared -fPIC -O2 -o "$lib" -Wl,--whole-archive "$out/libcell-x64.a" \
  -Wl,--no-whole-archive "$here/tools/android/android_x64_shim.c" -ldl -lm -llog -Wl,-z,max-page-size=16384 -Wl,--no-undefined
fi

echo "== Java -> dex"
javac --release 11 -cp "$jar" -d "$out/classes" $(find "$app/java" -name '*.java')
minapi=28; [ "$abi" = x86_64 ] && minapi=29
"$bt/d8" --min-api $minapi --lib "$jar" --output "$out/apk" $(find "$out/classes" -name '*.class')

echo "== package"
sed -e "s|android:label=\"Bloodcell\"|android:label=\"$label\"|" -e "s|android:minSdkVersion=\"28\"|android:minSdkVersion=\"$minapi\"|" \
  "$app/AndroidManifest.xml" > "$out/AndroidManifest.xml"
"$bt/aapt2" link -o "$out/base.apk" --manifest "$out/AndroidManifest.xml" -I "$jar" --rename-manifest-package "$app_id"
# add classes.dex and lib/ to the APK (Python's zipfile: no `zip` needed)
python3 - "$out/base.apk" "$out/apk" <<'PY'
import sys, zipfile, pathlib
apk, root = sys.argv[1], pathlib.Path(sys.argv[2])
with zipfile.ZipFile(apk, "a", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(root.rglob("*")):
        if f.is_file():
            z.write(f, f.relative_to(root).as_posix())
PY
"$bt/zipalign" -f 4 "$out/base.apk" "$out/aligned.apk"

# a local debug key (made once, not in git)
ks=${CELL_KEYSTORE:-$HOME/.android/bloodcell-debug.keystore}
if [ ! -f "$ks" ]; then
  mkdir -p "$(dirname "$ks")"
  keytool -genkeypair -keystore "$ks" -storepass android -keypass android -alias cell -keyalg RSA -keysize 2048 \
    -validity 10000 -dname "CN=Bloodcell debug" >/dev/null 2>&1
fi
"$bt/apksigner" sign --ks "$ks" --ks-pass pass:android --key-pass pass:android --out "$out/bloodcell.apk" "$out/aligned.apk"
ls -l "$out/bloodcell.apk" "$lib"
