#!/bin/sh
# A Bloodcell desktop app for Windows or macOS, built here as a source bundle that finishes on the target machine.
#   tools/desktop/build-bundle.sh <app package dir> <windows-x64 | windows-arm64 | macos-arm64 | macos-x64> [out dir]
# Blood compiles the app (Bloodcell + Blood's UI kit: Direct3D 12 on Windows, Metal on macOS) to LLVM IR here.
# On the target: Windows: install LLVM (clang) and Visual Studio Build Tools (the Windows SDK), then run
#   powershell -ExecutionPolicy Bypass -File bootstrap.ps1
# macOS: Xcode command line tools, then `sh bootstrap.sh`. Either makes the program beside the bundle.
set -e
app=$(cd "${1:?app package dir}" && pwd)
target=${2:?target}
name=$(sed -n 's/^ *name: *"\([^"]*\)".*/\1/p' "$app/package.blood" | head -1)
out=${3:-$app/.bloodwork/dist/$name-$target}
blood=${BLOOD:-blood}
rm -rf "$out" && mkdir -p "$(dirname "$out")"
( cd "$app" && "$blood" build --release --target "$target" --emit ir -o "$out" )
if [ -d "$app/assets" ]; then cp -r "$app/assets" "$out/assets"; fi
case "$target" in
  windows-*) how='Windows: install LLVM (clang) and Visual Studio Build Tools, then run: powershell -ExecutionPolicy Bypass -File bootstrap.ps1' ;;
  *) how='macOS: install the Xcode command line tools, then run: sh bootstrap.sh' ;;
esac
printf '%s (%s), a Bloodcell app built from Blood as LLVM IR.\n\n%s\n\nKeep the assets folder beside the program.\n' \
  "$name" "$target" "$how" > "$out/README.txt"
echo "bundle: $out"
echo "$how"
