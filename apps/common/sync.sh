#!/bin/sh
# Copies common/look.blood.in into every app as look.blood, with the app's namespace.
cd "$(dirname "$0")/.."
for a in ledgerline notes week tasks gauges settings photos weather; do
  sed "s/^namespace APPNS/namespace $a/" common/look.blood.in > "$a/look.blood"
done
