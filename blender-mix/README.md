# blender-mix — new ricks-clip kit × current ricks-clip (Pinoy + Josh brand)

Goal: run the **new kit’s Blender/Eevee world** headless, with the **portable walk_layers
characters**, inside **our current skill’s Pinoy sets + locked Josh brand character**.

## Layout
- `kit-src/ricks-clips-kit/` — the new kit (`ricks-clips-kit_1.zip`), contents copied as-is.
  Hardcoded `/home/claude/{kit,oil,full,tower}` prefixes were replaced with absolute paths
  inside this project (`…/blender-mix/kit-src/ricks-clips-kit/{kit,,full,tower}`) — re-point
  these if the project moves to another device (relative `__file__` anchoring is the TODO).
- `walk_layers/` — `walk_layers_40_small.zip` (40 characters × torso+8 walk frames, 740×1600
  PNGs + shared arms/legs). Pre-baked; usable directly as Blender card textures or JS sprites.
- `fonts/Montserrat[wght].ttf` — downloaded variable font (kit scripts hardcode the
  `/usr/share/fonts/…Montserrat[wght].ttf` system path; patched to this copy).
- `mix_test_still.py` — Phase-1 proof: portable character card (`boss_walk3`) in a simple
  Pinoy kwartho (bedroom: kahoy bed, kumot, unan, bintana + kurtina) rendered Eevee headless.

## Phase 1 status (2026-12-24)
- [x] Kit + walk layers copied into the project; `/home/claude` paths patched; font bundled.
- [x] Blender 5.3.1 portable in `~/opt/blender-5.3.1-linux-x64/` (updated 2027-01-01; render scripts migrated to Eevee Next via the dual-version `_setup_eevee` helper — legacy 4.1.1 kept in `~/opt` as fallback and still runs the same scripts).
      Missing `libSM.so.6`/`libICE.so.6` solved without sudo: `apt-get download libsm6 libice6`
      extracted to `~/opt/blender-deps`, run with
      `LD_LIBRARY_PATH=$HOME/opt/blender-deps/usr/lib/x86_64-linux-gnu`.
- [x] Test still rendered headless in WSL2 (`mix_test_render/still_mix.jpg`, 540×960, 32 samples,
      ~1.8–5.7 s/frame). EGL/ZINK warnings appear but Eevee renders via Mesa software fallback —
      true RTX 3050 GPU path is still untested; validate at full 1080×1920 before trusting speed.
- [ ] `rsvg-convert` — needed only to *generate* new cast art with `gen.py`/`cast_*.py`;
      apt install needs sudo (not passwordless here) — the baked walk PNGs need no generation.
- [ ] Kit’s own still (`build_full_f16.py -- stills …`) — needs `assets/` cast layers from
      `cast_oil.py` etc., i.e. `rsvg-convert` first.
- [ ] Josh brand card: export locked Josh (JS `josh_brand.js`) as transparent PNG(s)
      (wave/happy/sad poses) for Blender cards — narrator-exclusive, never for story cast.
- [ ] Pinoy sets in bpy (kwartho/park Luneta/daan) using kit `part_world` builders.

Run the proof:
```
~/opt/blender-4.1.1-linux-x64/blender -b --factory-startup -y -P Skill/ricks-clip/blender-mix/mix_test_still.py
# -> blender-mix/mix_test_render/still_mix.jpg
```
