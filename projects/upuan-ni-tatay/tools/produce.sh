#!/usr/bin/env bash
# Master render. STAGE=encode reuses already rendered 3D and cartoon passes.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd -P)"
cd "$here/../../../../.."
project="$(dirname "$here")"
out="$project/renders"
mkdir -p "$out"
export OPENBLAS_NUM_THREADS=1
py="${FILM_PYTHON:-python3}"
mix="${1:-$out/voiced-mix.wav}"
if [[ ! -s "$mix" && "$mix" == "$out/voiced-mix.wav" ]]; then "$py" "$here/mix.py"; fi
if [[ ! -s "$mix" ]]; then echo "Mix not found at $mix" >&2; exit 1; fi
case "${STAGE:-all}" in
  all)
    python3 studio/ricks-clip/tools/build_toon.py "$project"
    node "$here/plan.mjs"
    bash "$here/sets.sh"
    REFRESH_VIEWS=1 bash tools/blender.sh -b --factory-startup -t 10 -y --python-exit-code 1 -P "$here/capture_sets.py"
    g++ -std=c++17 -shared -fPIC -march=native -ffast-math -O3 "$here/stage.cpp" -o "$out/stage.so"
    "$py" "$here/backgrounds.py"
    node "$here/layers.mjs"
    ;;
  encode) ;;
  *) echo 'Expected STAGE=all or STAGE=encode' >&2; exit 2;;
esac
g++ -std=c++17 -shared -fPIC -march=native -O3 "$here/composite.cpp" -o "$out/composite.so"
"$py" "$here/finish.py" "$mix" ${RESUME_REELS:+--resume}
