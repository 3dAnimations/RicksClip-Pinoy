# Character references — look here BEFORE designing any cast

The AI must open the relevant sheet/ref below and compare against it before
drawing a new character. Style is locked (see `RULEBOOK.md` +
`docs/01_STYLE_BIBLE.md`, mandatory). Everything needed is bundled in this
zip — no external lookups.

## The rigs (code that draws the characters)

| File | What it is |
|---|---|
| `characters/rick.js` | Human cast rig — the approved Ricks-style bean-head humans. ALL story humans use this. |
| `characters/rick_ext.js` | Rig extensions (extra poses/props) |
| `characters/walk_cast.js` + `characters/walk_layers/` | Walk-cycle cast + layered walk frames |
| `characters/josh_brand.js` | LOCKED Josh Option A narrator/presenter — **presenter ONLY, never a story character** |
| `assets/monsters/rig_kit.js` | Shared helpers for monster rigs (see `HORROR-SETUP.md`) |

## Approved look — reference images (compare every new cast against these)

| File | Use it to check |
|---|---|
| `characters/sheets/faces_vs_ricks.jpg` | Face style vs. the real Ricks look — the #1 style check before showing a cast |
| `characters/sheets/josh-option-a-locked-sheet.png` | The locked Josh narrator look (Option A) |
| `characters/sheets/josh-narrator-design-sheet.png` | Josh narrator design sheet |
| `characters/sheets/josh-profile-r2-design-sheet.png` | Josh profile version 2 |
| `characters/sheets/roster.jpg` | Cast roster / lineup presentation style |
| `characters/refs/josh-approved-option-a-ref.png` | Approved Josh Option A reference photo/pose |
| `characters/refs/josh-profile-ref.png` | Josh profile reference |
| `characters/refs/josh-hoodie-option-a-superseded.png` | Superseded hoodie variant — do NOT use (kept for history) |
| `characters/refs/thumbnail-style-isa-ka-bang-avoidant.png` | Thumbnail face/text style example |

## Source study (where the style comes from)

| File(s) | What |
|---|---|
| `reference/ricks-study/chars.jpg`, `coaster_sheet.jpg`, `jar_sheet.jpg` | Frame-by-frame approved Ricks character/look sheets |
| `reference/ricks-study/sheets/*.{jpg}` | Per-video study sheets (hooks, transitions, endings, overviews) |
| `reference/ricks-study/data/` | Measured study data (scripts/transcripts/stats of the 19-video study) |
| `reference/triple_hook_transcript.txt` | Triple-hook transcript from the study |
| `reference/celyxi/sheet*.jpg`, `detail_frames.jpg` | Set-detail study (see `docs/08_SET_QUALITY_CELYXI_STUDY.md`) |
| `reference/kit-reports/*.md` | Kit reports: characters, outlines, lighting, depth, grade, motion, textures |

## Standing character rules (from SKILL.md + RULEBOOK)

1. **New cast for every video.** Never reuse old characters from a previous
   project. Show the new design sheet and get approval before building scenes.
2. **Josh = narrator only.** LOCKED Option A (`josh_brand.js`) presents/intros;
   he never appears as a story character. FPV arms are the survivor's, never Josh's.
3. **Faces:** crisp unlit white + slight face glow (screen blend 0.4) at final.
   No kit-default characters, no hat-only/cropped-face frames.
4. **Something moves every frame** — poses come from the rig's action set; plan
   the word-by-word action timeline (RULEBOOK / `docs/07_RICKS_DEEP_STUDY.md`).
5. Per-project cast lives in `projects/<slug>/<slug>_cast.js`; after any cast
   change run `python3 tools/build_toon.py projects/<slug>`.
