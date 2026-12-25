#!/bin/bash
# Builds the programs the docs pictures are taken from (tools/site/shots.py), in this checkout:
#   apps (Linux + web), examples/docshots, examples/gallery, examples/showcase, the terminal shots dump.
#   tools/site/shots-build.sh [job ...]     (default: all; jobs: docshots tuishots gallery showcase <app> web-<app>)
# Needs BLOOD (default blood), BLOOD_CC / BLOOD_CPU as for any Linux build (see README), BLOODWORK for web builds.
set -u
here="$(cd "$(dirname "$0")/../.." && pwd)"
blood=${BLOOD:-blood}
nice=${SHOTS_NICE:-10}   # 0 on a busy machine where other builds run at normal priority
apps="ledgerline notes week tasks gauges settings photos weather"
jobs=${*:-docshots tuishots gallery showcase $apps $(for a in $apps; do printf 'web-%s ' $a; done)}
ulimit -s unlimited 2>/dev/null || true

ok=0; failed=""
for job in $jobs; do
  log="${TMPDIR:-/tmp}/bloodcell-shots-$job.log"
  echo "== $job $(date +%T)"
  case $job in
    docshots) d=examples/docshots; mkdir -p $here/$d/.bloodwork/bin; ( cd $here/$d && nice -n "$nice" "$blood" build --release -o .bloodwork/bin/docshots ) ;;
    tuishots) mkdir -p $here/tui/.bloodwork/bin; ( cd $here/tui && nice -n "$nice" "$blood" build celltui.shots.main -o .bloodwork/bin/shots ) ;;
    gallery|showcase) d=examples/$job; mkdir -p $here/$d/.bloodwork/bin; ( cd $here/$d && nice -n "$nice" "$blood" build --release -o .bloodwork/bin/$job ) ;;
    web-*) nice -n "$nice" sh $here/apps/build.sh ${job#web-} web ;;
    *) nice -n "$nice" sh $here/apps/build.sh $job linux ;;
  esac > "$log" 2>&1 && { ok=$((ok + 1)); rm -f "$log"; } || { failed="$failed $job"; echo "   failed: see $log"; }
done
echo "built $ok; failed:${failed:- none}"
