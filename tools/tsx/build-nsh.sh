#!/bin/sh
# A CrabOS app (its shipped NSH bundle.js, unchanged) with Blood services -> a native program on Bloodcell's NSH
# runtime (runtime/) and GPU host. The bundle and its assets/ stay beside the package (read at start).
#   tools/tsx/build-nsh.sh apps/crabos-port/<app>   -> apps/crabos-port/<app>/.bloodwork/bin/<package name>
set -e
ulimit -s unlimited 2>/dev/null || true
here="$(cd "$(dirname "$0")/../.." && pwd)"
app="$(cd "${1:?app dir}" && pwd)"
blood=${BLOOD:-/data/opt/blood-bin/blood}
name=$(sed -n 's/^ *name: *"\([^"]*\)".*/\1/p' "$app/package.blood" | head -1)
mkdir -p "$app/.bloodwork/bin"
grep -qs '@host "' "$app"/*.blood && bun "$here/tools/tsx/services.mjs" "$app" "$app" nsh
( cd "$app" && [ -f package.lock ] || "$blood" pkg lock >/dev/null )
( cd "$app" && BLOOD_CC=${BLOOD_CC:-/data/opt/wgpu-native/bin/wgpu-cc} BLOOD_CPU=${BLOOD_CPU:-generic} nice "$blood" build --release -o "$app/.bloodwork/bin/$name" )
echo "linux: $app/.bloodwork/bin/$name"
