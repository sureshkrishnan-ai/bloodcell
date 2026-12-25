#!/bin/sh
# wasm-ld with an 8 MB stack: Bloodcell's drawing walks the element tree recursively, and wasm-ld's default
# stack (64 KB) overflows on bigger screens ("memory access out of bounds" in open_surface).
for c in "$CELL_REAL_WASM_LD" /usr/lib/llvm-*/bin/wasm-ld /usr/bin/wasm-ld-* /usr/bin/wasm-ld; do
  [ -n "$c" ] && [ -x "$c" ] && exec "$c" "$@" -z stack-size=8388608
done
echo "wasm-ld not found" >&2; exit 1
