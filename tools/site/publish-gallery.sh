#!/bin/sh
# Puts the Gallery's web build on the docs site: examples/gallery/.bloodwork/web/site -> <site>/out/play/gallery.
# Run it after cell_site has built the pages (site/content/gallery.md embeds play/gallery/index.html).
#   tools/site/publish-gallery.sh [site dir]          (default: site; CELL_GALLERY_WEB=<web build> for another build)
# The web build: see examples/gallery/README.md.
set -e
here="$(cd "$(dirname "$0")/../.." && pwd)"
site=${1:-$here/site}
web=${CELL_GALLERY_WEB:-$here/examples/gallery/.bloodwork/web/site}
if [ ! -f "$web/surface.wasm" ]; then
  echo "publish-gallery: no web build in $web (build it first: examples/gallery/README.md)" >&2
  exit 1
fi
out="$site/out/play/gallery"
rm -rf "$out"
mkdir -p "$out"
cp -r "$web"/. "$out"/
echo "publish-gallery: $(du -sh "$out" | cut -f1) -> $out"
