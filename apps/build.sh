#!/bin/sh
# Builds a Bloodcell app for Linux, the web or Android.
#   apps/build.sh <app> linux     -> apps/<app>/.bloodwork/bin/<app> (and its assets beside it)
#   apps/build.sh <app> web       -> apps/<app>/.bloodwork/web/site  (serve it: python3 -m http.server -d ...)
#   apps/build.sh <app> android   -> apps/<app>/.bloodwork/android/<app>.apk
# Needs the Blood compiler (BLOOD, default `blood` on PATH); the web and Android builds use Bloodwork's
# generators (BLOODWORK: the IDE's source folder, default ../bloodwork/ide next to this repository).
set -e
# deep Blood code can need more than the default 8 MB stack in the compiler
ulimit -s unlimited 2>/dev/null || true
app=${1:?app name}
target=${2:-linux}
here="$(cd "$(dirname "$0")/.." && pwd)"
dir="$here/apps/$app"
blood=${BLOOD:-blood}
bloodwork=${BLOODWORK:-$here/../bloodwork/ide}
[ -f "$dir/package.blood" ] || { echo "no app $app"; exit 1; }
# the app's state type: the one main.blood implements cell.App for (an app written with cell.Ui), or none: an app
# designed as a form (its main form, main_form.form, is the screen; see apps/FORMS.md)
type=$(sed -n 's/^impl cell.App for \([A-Za-z0-9_]*\).*/\1/p' "$dir/main.blood" | head -1)
form=""
[ -z "$type" ] && [ -f "$dir/main_form.form" ] && form="$dir/main_form.form"
label=$(echo "${type:-$app}" | sed 's/^./\U&/')
gen() {   # gen web|android <out>
  if [ -n "$form" ]; then
    # a form: Bloodwork writes gen/ from it, then the target's package (web: generate_form, Android: generate)
    python3 -c "import sys, json; sys.path.insert(0, '$bloodwork/src'); from bloodwork_ide import bloodgen_$1 as g; p = '$form'; f = g.generate_form if '$1' == 'web' else g.generate; print(f(p, json.load(open(p, encoding='utf-8')), '$2'))"
  else
    python3 -c "import sys; sys.path.insert(0, '$bloodwork/src'); from bloodwork_ide import bloodgen_$1 as g; print(g.generate_app('$dir', '$type', '$2'))"
  fi
}
case "$target" in
  linux)
    mkdir -p "$dir/.bloodwork/bin"
    # a form app: gen/ is written from the form first (the designer does the same on every save)
    if [ -n "$form" ]; then
      python3 -c "import sys, json; sys.path.insert(0, '$bloodwork/src'); from bloodwork_ide import bloodgen as g; p = '$form'; g.generate(p, json.load(open(p, encoding='utf-8')))"
    fi
    ( cd "$dir" && BLOOD_CPU=${BLOOD_CPU:-generic} "$blood" build --release -o "$dir/.bloodwork/bin/$app" )
    if [ -d "$dir/assets" ]; then rm -rf "$dir/.bloodwork/bin/assets"; cp -r "$dir/assets" "$dir/.bloodwork/bin/assets"; fi
    echo "linux: $dir/.bloodwork/bin/$app" ;;
  web)
    gen web "$dir/.bloodwork/web/blood"
    CELL_WEB_DIR="$dir/.bloodwork/web/blood" CELL_OUT="$dir/.bloodwork/web/site" CELL_TITLE="$label" CELL_ASSETS="$dir/assets" \
      CELL_INDEX="$here/apps/common/index.html" sh "$here/tools/web/build-web.sh" ;;
  android)
    if [ -n "$form" ]; then
      echo "android: $app is a desktop form (see apps/FORMS.md): a phone needs its own form"; exit 1
    fi
    gen android "$dir/.bloodwork/android/blood"
    ( cd "$dir/.bloodwork/android/blood" && "$blood" pkg lock >/dev/null )
    CELL_APP_DIR="$dir/.bloodwork/android/blood" CELL_APP_ROOT="$app.jni_step" CELL_APP_ID="dev.bloodcell.$app" CELL_APP_LABEL="$label" \
      CELL_OUT="$dir/.bloodwork/android/apk" CELL_ASSETS="$dir/assets" sh "$here/tools/android/build-apk.sh"
    cp "$dir/.bloodwork/android/apk/bloodcell.apk" "$dir/.bloodwork/android/$app.apk"
    echo "android: $dir/.bloodwork/android/$app.apk" ;;
  *) echo "target: linux, web or android"; exit 1 ;;
esac
