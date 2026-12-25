#!/bin/sh
# Bloodcell web build: a generated web package (Bloodwork's bloodgen_web) -> surface.wasm + Blood's browser host.
#   CELL_WEB_DIR=<generated package> CELL_OUT=<site dir> [CELL_ASSETS=<folder>] [CELL_TITLE=...] tools/web/build-web.sh
# The page around the app: tools/web/index.html (480 x 800), or CELL_WEB_W / CELL_WEB_H for another size
# (CELL_WEB_H=auto: the surface's CSS height), or CELL_INDEX=<your index.html> (it needs #surface, #back, #labels, #access).
# Needs wasm-ld (LLVM lld: `apt install lld-19`, or BLOOD_WASM_LD=/path/to/wasm-ld).
set -e
here="$(cd "$(dirname "$0")/../.." && pwd)"
blood=${BLOOD:-blood}
dir=${CELL_WEB_DIR:?set CELL_WEB_DIR}
out=${CELL_OUT:?set CELL_OUT}
title=${CELL_TITLE:-Bloodcell app}
# the linker: wasm-ld with a bigger stack (tools/web/wasm-ld.sh finds the real one)
export CELL_REAL_WASM_LD="${BLOOD_WASM_LD:-}"
export BLOOD_WASM_LD="$here/tools/web/wasm-ld.sh"
mkdir -p "$out"
out="$(cd "$out" && pwd)"   # absolute: the build below runs from the package folder
entry=$(sed -n 's/^namespace \([^ ]*\).*/\1/p' "$dir/web.blood" | head -1)
export BLOOD_CPU=${BLOOD_CPU:--mno-simd128}   # LLVM 19 crashes splitting some wasm SIMD ops
( cd "$dir" && "$blood" pkg lock >/dev/null && "$blood" build "$entry" --release --emit cdylib --target wasm32-unknown-unknown -o "$out/surface.wasm" )
# Blood's browser host (pkg ui.web) and the shaders (pkg ui), from Blood's package store as the lock names them
# (BLOOD_UI_WEB / BLOOD_UI: those package folders, e.g. pkg/ui/web and pkg/ui of a Blood source checkout)
store="${XDG_CACHE_HOME:-$HOME/.cache}/blood/pkgs"
locked() {   # locked <package name> -> its folder in the store
  h=$(awk -v n="$1" '$1 == "name:" && $2 == "\""n"\"" { f = 1 } f && $1 == "hash:" { gsub(/"|blake3:/, "", $2); print $2; exit }' "$dir/package.lock")
  [ -n "$h" ] && [ -d "$store/$h" ] && echo "$store/$h"
}
web=${BLOOD_UI_WEB:-$(locked ui.web)}
ui=${BLOOD_UI:-$(locked ui)}
[ -f "$web/js/host.js" ] || { echo "build-web: no ui.web package (set BLOOD_UI_WEB)" >&2; exit 1; }
[ -f "$ui/linux/shaders.wgsl.inc" ] || { echo "build-web: no ui package (set BLOOD_UI)" >&2; exit 1; }
rm -f "$out/"*.js "$out/ui.wgsl"   # copies from the store are read-only: replace them, never write into them
cp "$web/js/"abi.js "$web/js/"trap.js "$web/js/"host.js "$web/js/"window.js "$web/js/"render.js "$web/js/"editor.js "$out/"
chmod u+w "$out/"*.js   # ours replace some of them below
# our additions over Blood's host: strokes, triangles and pictures (js/extras.js, called from js/host.js)
cp "$here/tools/web/js/"*.js "$out/"
cp "$ui/linux/shaders.wgsl.inc" "$out/ui.wgsl" && chmod u+w "$out/ui.wgsl"
# the text face the page draws with (js/host.js loads it; SIL OFL 1.1, tools/web/fonts/OFL.txt)
mkdir -p "$out/fonts" && cp "$here/tools/web/fonts/"* "$out/fonts/"
# the pictures' files by image id (the generator writes it when the app has pictures in its assets)
if [ -f "$dir/images.json" ]; then cp "$dir/images.json" "$out/images.json"; fi
index=${CELL_INDEX:-$here/tools/web/index.html}
size=""
[ -n "$CELL_WEB_H" ] && size="$size -e s|data-height=\"800\"|data-height=\"$CELL_WEB_H\"|"
[ -n "$CELL_WEB_W" ] && size="$size -e s|main{width:min(100%,480px)}|main{width:min(100%,${CELL_WEB_W}px)}|"
sed -e "s|<title>.*</title>|<title>$title</title>|" $size "$index" > "$out/index.html"
if [ -n "$CELL_ASSETS" ] && [ -d "$CELL_ASSETS" ]; then cp -r "$CELL_ASSETS" "$out/assets"; fi
echo "web: $out (serve it over http://localhost)"
