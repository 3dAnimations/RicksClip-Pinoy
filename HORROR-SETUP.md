# Horror setup — Pinoy Urban Legends mode (bundled in this zip)

Everything needed to run the horror mode of this skill is in this package.
Authoritative detail: `SKILL.md` §3 + `docs/legacy-pinoy-urban-legends.md`.

## Mode defaults (quick reference)

| Setting | Value |
|---|---|
| Language | Tagalog/Taglish, audience taga-Pinas, Pinas-based locations |
| Voice | Kuya Pedro Penduko (`DxICOrDlizHfox9uSCDm`), Eleven v4 — Stability 45% · Similarity 80% · Style 20% (ElevenLabs **web UI**, no API key by default; check credits with Josh first) |
| Intro | LOCKED Josh Option A: "Hi, I'm Josh. Ngayon tatalakayin natin ang [legend/place]…" over the night scene — **NO SCP dossier** |
| Map transition | Accurate PH map module, pin pulses at the real location, zoom-in through mist into the first 3D plate |
| Length | 2:00–2:30 max (hard cap 150s); 3 survival rules max; loop ending |
| Music bed | `assets/audio/ominous_horror_story_ambient.mp3` (~20 dB under voice, crossfade-loop if >90s) |
| Review gate | Storyboard stills → Josh approves → direct 1080p30 final (skip 480p preview) |
| Posting | Outside this skill — owner's local system schedules/posts (SKILL.md §10) |

## Bundled horror assets

| Path | What |
|---|---|
| `assets/maps/ph_map.js` (+ `ph_earth.js`, `ph_streets.js`) | Accurate Philippines map + zoom-in transition module |
| `assets/monsters/catalog.json` | Monster catalog — ALWAYS check first before designing a creature |
| `assets/monsters/rig_kit.js` | Shared 2D monster-rig helpers (IK limbs, hands, shadows, wisps) |
| `assets/monsters/<slug>.js` | 2D Canvas monster rigs: `balete_lady`, `blacklady`, `elsilbon`, `encanto`, `grimreaper`, `minotaur`, `slenderman` (pure 2D, NO 3D models, NO bean-heads; `whitelady` samples exist in `samples/`) |
| `assets/monsters/references/*_turnaround_ref.png` | Turnaround reference images per monster (balete_lady, blacklady, elsilbon, minotaur + video stills) |
| `assets/monsters/samples/` | Per-monster samples: night scene, stalk clip (.mp4), stalk sheet, turnaround — the verification look |
| `assets/audio/ominous_horror_story_ambient.mp3` | Horror music bed |
| `assets/props/` (`tricycle.js`, `references/`, `samples/`) | Pinoy props (tricycle etc.) |
| `Horror-Content/` | Research vault: `Research/` (origins, fact-checking…), `Urban-Legends/`, `Scripts/` (drafts/approved), `Source-Links/`, `Performance/` (incl. swipe-jail analysis), `Templates/` |
| `blender/`, `blender-mix/` | 3D set builders for Eevee background plates (65%/24 samples storyboard → 100%/32+ final; ≥7–10 plates, 3-layer dressed Pinas sets) |
| `projects/*/tools/render_bgs.py` | Per-episode Eevee plate generators (copy the pattern for a new episode) |
| `templates/script-template.txt` | Script template |

Note: in the full AiContent repo, `Horror-Content/` and the music library
(`Music/`) live at the repo root — this zip bundles copies inside the skill
so it also works standalone.

## Monster workflow (summary)

1. Check `assets/monsters/catalog.json`. Existing creature → use its rig/samples.
2. Missing creature → ask Josh for a reference image first (or his OK to
   design original) → build pure-2D Canvas rig at `assets/monsters/<slug>.js`
   via `rig_kit.js` (front/side/back/stalk; idle/stalk/reach/loom/freeze)
   → render the 4-piece verification pack (turnaround/night/stalk sheet/clip)
   → register in `catalog.json`.
3. World-match sets, props, costumes, signage 100% to the legend's place.

## Research gate (before drafting a script)

Check `Horror-Content/` for duplicates; record PH origin/variations/earliest
mentions with source URLs (`Source-Links/`); separate documented folklore
from fictional adaptation — never invent eyewitness quotes, dates, or news.
Use `Horror-Content/Templates/Legend-Research-Template.md` for a new legend.
