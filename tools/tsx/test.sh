#!/bin/sh
# TSX tests, headless: per-component render + event round trip (QuickJS + the Blood side, no window), the parity
# check, and the runtime's JS-side checks under Bun.
#   tools/tsx/test.sh [cell-demos binary]   (default ./cell-demos; build it: blood build -o cell-demos)
set -e
here="$(cd "$(dirname "$0")/../.." && pwd)"
demos=${1:-$here/cell-demos}
out="$here/tests/tsx/.out"
mkdir -p "$out"
bun "$here/tools/tsx/gen.mjs" >/dev/null
bun "$here/tools/tsx/gen-tests.mjs"
( cd "$here/tests/tsx" && bun build components.gen.tsx --outfile "$out/components.js" --format=iife --target=browser --minify-syntax --minify-whitespace >/dev/null )
echo "== JS side (Bun): every handler gets its value"
bun "$here/tests/tsx/js-check.cjs" "$out/components.js"
echo "== parity"
bun "$here/tools/tsx/parity.mjs"
echo "== Blood side (QuickJS + cell.Ui, headless): $demos ui-check"
"$demos" ui-check "$out/components.js"
