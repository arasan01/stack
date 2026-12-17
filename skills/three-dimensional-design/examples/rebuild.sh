#!/usr/bin/env bash
set -euo pipefail
unset CDPATH

if [[ $# != 2 || ! -f $1/scene.js ]]; then
  echo 'Usage: bash rebuild.sh EXAMPLE_DIRECTORY NEW_OUTPUT_DIRECTORY' >&2
  exit 2
fi
source_dir=$(cd -- "$1" && pwd -P)
mkdir -- "$2"
cd -- "$2"
out=$(pwd -P)
cp -- "$source_dir/scene.js" "$out/scene.js"
export BAKU_RUNTIME_DIR
BAKU_RUNTIME_DIR=$(mktemp -d)
ba_run() { ba --session study "$@"; }
cleanup() {
  if ba_run session.shutdown; then
    rm -rf -- "$BAKU_RUNTIME_DIR"
  fi
}
trap cleanup EXIT

for variant in study final; do
  study=false
  if [[ $variant == study ]]; then study=true; fi
  ba_run session.reset --width 800 --height 600
  ba_run script "$out/scene.js" --root "$out" --params "{\"study\":$study}"
  ba_run scene.validate
  ba_run session.save --path "$out/$variant.blend" --compress
  ba_run render.frame --path "$out/$variant.png"
done
ba_run render.contact_sheet --images '["study.png","final.png"]' --cols 2 \
  --tile_width 400 --tile_height 300 --path "$out/pair.png"
