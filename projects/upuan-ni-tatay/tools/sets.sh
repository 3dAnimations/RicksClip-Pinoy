#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cd "$here/../../../../.."
export FINAL_SETS=1 ROOM_SAMPLES=24 CHURCH_SAMPLES=24
mkdir -p "$here/../renders"
for set in home church; do
    bash tools/blender.sh -b --factory-startup -y -t 10 --python-exit-code 1 -P "$here/$set.py" > "$here/../renders/$set.log" 2>&1 || { tail -20 "$here/../renders/$set.log"; exit 1; }
    grep 'Saved:' "$here/../renders/$set.log"
done
