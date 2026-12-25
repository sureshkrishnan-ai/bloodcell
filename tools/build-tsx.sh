#!/bin/sh
# TSX app -> one JavaScript file for QuickJS. Bun does the TSX -> JS step at build time (any TSX compiler works).
#   tools/build-tsx.sh apps/greeter-tsx      -> apps/greeter-tsx/app.js
set -e
cd "$1"
exec bun build App.tsx --outfile app.js --format=iife --target=browser --minify-syntax --minify-whitespace
