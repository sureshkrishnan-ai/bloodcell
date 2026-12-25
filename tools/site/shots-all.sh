#!/bin/sh
# Re-takes every picture of the Bloodcell docs at 2x device scale, stores them losslessly, writes their 1x size
# into the pages, rebuilds site/out and checks the pictures for personal data. Run from anywhere:
#   tools/site/shots-all.sh            pictures from the programs already built (see shots-build.sh)
#   BUILD=1 tools/site/shots-all.sh    build them first (slow: every app for Linux and the web)
#   BIN_ROOT=/other/checkout ...       take the programs from another checkout (e.g. a clean worktree)
# Parts: python3 tools/site/shots.py apps|components|tui|platforms (see its header).
# Not re-taken here: the Android pictures (*-android.png: taken on a phone).
set -e
here="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$here"
[ "${BUILD:-0}" = 1 ] && sh tools/site/shots-build.sh
export SHOTS_TMP="${SHOTS_TMP:-$(mktemp -d)}"
python3 tools/site/shots.py apps
python3 tools/site/shots.py components
python3 tools/site/shots.py tui
python3 tools/site/shots.py platforms
python3 tools/site/hidpi.py sizes
# pictures whose format changed: drop the old copies from site/out
( cd site/out/assets 2>/dev/null && find . -name '*.png' -o -name '*.webp' | while read -r f; do [ -e "../../assets/$f" ] || rm -f "$f"; done ) || true
tools/site/cell_site site
python3 tools/site/shots-check.py || echo "shots-check: look at the pictures listed above"
find site/assets -name '*.png' -o -name '*.webp' | xargs du -cb | tail -1 | sed 's/total/bytes of pictures in site\/assets/'
