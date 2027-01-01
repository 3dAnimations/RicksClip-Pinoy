---
name: ricks-clip
description: "Unified Josh video skill — ONE skill for all vertical videos (merged ricks-clip + pinoy-urban-legends + social-thumbnail + caption-design + audio-engineering + storytelling + quality-inspection). FIRST ask the genre: horror (Pinoy Urban Legends mode) or normal storytelling (Josh lane). Covers script/hooks, cast, storyboard approval, preview, 1080p30 final, captions, thumbnails/covers, audio/SFX/music, QA gates, packaging, scheduling/posting. Full legacy texts archived in docs/legacy-*.md."
---

# Ricks Clip — Unified Video Skill (Josh)

One skill for every vertical video. Art direction: `RULEBOOK.md` + `docs/01_STYLE_BIBLE.md`
(mandatory). Delivery details: `WORKFLOW.md`. Install: `INSTALL.md`.

## PREFLIGHT — check tools FIRST, ask before installing (mandatory)

Before the genre gate, on every new session/project:

1. Run the checker (installs **nothing**, stdlib only):
   `python3 tools/check_tools.py` (Windows: `py tools\check_tools.py`).
   It verifies Python 3.10+, Node 18+, npm, ffmpeg+libass, Blender 4.x,
   a Chromium/Edge browser, the `playwright` Node package, the Python
   packages (pillow/numpy/scipy/opencv/soundfile/pyloudnorm), and that the
   bundled files are intact — incl. `CHARACTER-REFERENCES.md`,
   `HORROR-SETUP.md`, fonts, three.js, monster catalog, PH map, horror
   music bed, and character refs/sheets.
2. Show Josh the OK / MISSING / OPTIONAL results.
3. **If a required tool is missing, ASK — never install silently:**
   for each missing tool ask exactly:
   *"Recommended to install: \<tool\> — install now? (yes/no)"*
   Wait for his answer. (Optional tools like `faster-whisper`/`uv` are
   asked separately and never block.) Never run sudo/apt/brew/installers
   or ask for a password without his explicit yes on that exact step.
4. If he says **yes:** run `python3 tools/check_tools.py --install-deps`
   (pip packages + `npm install playwright` in `tools/` only). System
   tools (Node, Blender, ffmpeg, browser) are not auto-installed —
   give the exact official command/source from `INSTALL.md` and run it
   only if he approves that exact command. Then re-run the checker.
5. If he says **no:** continue with what's available, state the limitation
   plainly (e.g. no Blender → no Eevee plates; no libass → SRT sidecar
   only, no caption burn-in), and log the choice (project BRAIN.md).
6. Character style: before any cast work, open `CHARACTER-REFERENCES.md`
   and compare against the bundled refs/sheets. Horror mode: follow
   `HORROR-SETUP.md` (bundled monster rigs/catalog, maps, music,
   `Horror-Content/` research vault).

## 0. GENRE GATE — ask first, every new video

Before any plan/script/storyboard, **ask Josh which genre**:

1. **Horror** — Pinoy Urban Legends mode (Section 3)
2. **Normal storytelling** — Josh lane (Section 2)

Wait for his answer unless the request already states the genre
("urban legends story" = horror; "sad story / funny / relasyon" = normal).
Never silently pick for him. The mode sets language, intro, length, music, review gate,
and posting targets below — everything else in this skill is shared.

## 1. Shared core pipeline (both genres)

1. **Script + hooks** (Section 4). Write `script.txt` in the project folder.
2. **Narration copy file** — immediately after the script, save
   `narration-for-elevenlabs.md` (voice/settings header + tone-tagged spoken text).
   **Voice rules:** Kuya Pedro Penduko (`DxICOrDlizHfox9uSCDm`, Eleven v4).
   **No API key needed by default:** the user pastes the script into the ElevenLabs
   **web UI** himself and drops the MP3 in. Standing rule: check
   `brain/elevenlabs-accounts.json` and confirm remaining credits with Josh first;
   label the exact Gmail account on every part, split parts-by-parts when balances
   are partial, stitch MP3 parts seamlessly, update balances after each take.
   (`tools/tts.py` exists as an optional shortcut for users with their own key.)
   Archive raw takes byte-identical in `Narration/<slug>/`.
3. **Cast design sheet — approve first.** Brand-new story cast per video
   (`<slug>_cast.js`, never reuse old characters). Josh (LOCKED Option A,
   `characters/josh_brand.js`) is presenter/narrator ONLY — never a story character.
   Run `python3 tools/build_toon.py projects/<slug>` after any cast change.
4. **Storyboard — approve before rendering video.** Numbered 1080×1920 stills
   (one still from the middle of every shot + key actions/reveals), sent to Josh.
   Horror mode goes storyboard → direct 1080p30 final (skip preview video);
   normal mode may add a low-quality (480p) preview approval before the final.
5. **Sound mix before final encode** — `renders/voiced-mix.wav`: voice forward,
   music ducked under speech, SFX on action/word moments (never plain voiceover),
   master **−14 LUFS**, no clipping. Pick music from `Music/` first (show Josh options).
6. **Captions** timed to the actual waveform (Section 5), burned in at final encode.
7. **Final render** 1080×1920 @ 30fps (face glow 0.4, animation per Section 8) + **QA gates** (Section 9):
   fix failures or disclose them honestly — never claim PASS falsely.
8. **Package** in `Vids/Final/<slug>/`: master `<slug>-1080p30.mp4`,
   `Extras/<slug>-Share-1080p30.mp4`, `Extras/Cover.jpg` (Section 6),
   `Extras/Caption.txt` (Section 5 hashtags), `Extras/<slug>.srt`.
9. **Log + post only on Josh's go.** Append dated entries to `brain/BRAIN.md` +
   the project note (`brain/11-Studio/Projects/<Title>/`) and run `npm run graphify`
   the same turn. Posting/scheduling: Section 10.

## 2. NORMAL storytelling mode (Josh lane defaults)

- **Language/audience:** Tagalog/Taglish, audience taga-Pinas; Pinas-based locations
  by default (sari-sari store, karinderya, eskinita, tricycle/jeepney, palengke,
  barangay, Pinoy homes, probinsya) unless the script says otherwise.
- **Intro/outro:** LOCKED Josh Option A opens with "Hi, I'm Josh."; close with a
  specific comment-trigger question + "Follow ka."
- **Length:** by format (short comedy/relasyon ~60–90s; sad/emotional ~1:45–2:00).
  Verify against real audio before final.
- **Targets:** TikTok `@aintjoshhh_` + FB Page `Joshhh` + IG `@ainttjoshh`
  (YouTube only when Josh specifies).

## 3. HORROR mode — Pinoy Urban Legends (defaults)

| Setting | Value |
|---|---|
| Language | Tagalog/Taglish (taga-Pinas) |
| Voice | Kuya Pedro Penduko, Eleven v4, **Stability 45% · Similarity 80% · Style 20%** (web UI; credits rule in §1.2). Never a foreign-accent voice here. |
| Intro | **NO SCP dossier.** LOCKED Josh Option A: *"Hi, I'm Josh. Ngayon tatalakayin natin ang [legend/place]…"* over the legend's authentic night scene |
| Map transition | On the place mention, cut to an **accurate PH map** (`assets/maps/ph_map.js`), pulse the pin at the real location, **zoom in** through mist straight into the first 3D plate (~5–7s total intro) |
| Length | **2:00–2:30 max** (hard cap 150s) |
| Music bed | `Music/ominous_horror_story_ambient.mp3` (crossfade-looped if >90s, ~20 dB under voice) |
| Review gate | Storyboard stills → approve → **direct 1080p30 final** (skip 480p preview) |
| Posting window | `21:00–24:00` Asia/Manila via `brain/pending-uploads.json` + `tools/auto_upload.py` (20:55 warning) |

**Episode format:** Josh intro + map zoom → sharp dread hook (5–10s) → fast explain +
**3 survival rules max** + stakes → walk-in & night escalation (clock stamps, rule
consequences, monster far→mid→close) → payoff by ~80–85% → **loop ending** echoing the
hook (comment question + "Follow ka." in `Caption.txt` or a tight final beat).

**Research gate (before drafting):** check `Horror-Content/` dataset for duplicates;
record PH origin/variations/earliest mentions with source URLs; separate documented
folklore from fictional adaptation (never invent eyewitness quotes/dates/news);
check swipe-jail retention diagnosis in `Horror-Content/Performance/`.

**Visual standards:** hybrid 2D-on-3D (rick.js humans + Canvas2D monster rigs over
Blender Eevee Pinas plates, 65%/24 samples storyboard → 100%/32+ final);
**≥7–10 distinct plates** per ~2-min episode, max ~2 consecutive cuts on same framing;
**3-layer dressed sets** (foreground framing / lived-in midground Pinoy props /
background depth — no bare roads or empty walls); **FPV arms-only POV** shots matched
1:1 to the survivor's sleeves/skin/watch (never Josh's); ≥4 hue families at night;
faces crisp unlit white + screen-blend glow 0.4 at final. Full detail:
`docs/legacy-pinoy-urban-legends.md` (authoritative horror text).

**Monster workflow:** check `assets/monsters/catalog.json` first. Missing creature →
ask Josh for a reference image FIRST (or his OK to design original), build pure-2D
Canvas rig at `assets/monsters/<slug>.js` via `rig_kit.js` (front/side/back/stalk;
idle/stalk/reach/loom/freeze; ink contour + rim glow; NO 3D models, NO bean-head
monsters), render 4-piece verification pack, register in catalog (environment +
encounter). World-match sets/props/costumes/signage 100% to the legend's place.

## 4. Script & hooks (storytelling merged)

- Triple hook (context → lean → contrarian snapback): `docs/03_HOOK_WRITING.md`;
  script formula: `docs/02_SCRIPT_WRITING.md`.
- **Question-first 0–10s** (analytics-proven): on-screen hook question at 0:00,
  spoken question by ~2s, concrete contrast + first tease by ~8s; re-hook every
  10–15s; shareable line ~15–20s; specific comment-trigger question at the end.
- Preserve dialogue sync and emotional pauses; never butt-cut narration.
- Maintain scene order and character/environment continuity; minimal transitions,
  let scenes breathe; subtitles timed to narration, not guesses.
- Flag continuity breaks to Josh instead of silently "fixing" story order.

## 5. Captions (caption-design merged)

Generic rules: max ~7 words per caption card, break on phrase boundaries;
bottom-center, high-contrast (white on translucent black), ≥28px at 1080p;
never overlap speech, minimum 0.8s per card; emphasis words sparingly.
Full legacy text: `docs/legacy-caption-design.md`.

**Josh finals standard (both genres):** burned-in **one-word** Lilita One cards
(128px, bottom-center, `y≈1680` at 1080×1920), word timings refined on the waveform
(`tools/refine-captions.py`, syllable-spread drift on fast words), phrase-level SRT
sidecar in the package. `Caption.txt` format: question title → 1–2 line hook →
brief disclaimer (horror) → comment-trigger question → **5 hashtags** (brand/topic tags).

## 6. Thumbnails & covers (social-thumbnail merged)

- One universal master 1080×1920, sRGB (PNG preferred, JPG acceptable) for
  TikTok/FB Reels/IG Reels/Shorts — no platform variants.
- Subject (face) large and central; critical text inside **x≈90–990, y≈260–1500**
  (survives IG 3:4 center crop and platform UI); never stretch/distort.
- Headline **3–7 words**, Lilita One, white + yellow (#FFD43B) key line, thick black
  stroke, never covering the face; spelling always correct (programmatic overlay only).
- Generate with the bundled script (Pillow+numpy, see `INSTALL.md`):

  ```bash
  uv run --with pillow --with numpy python3 tools/make_thumbnail.py \
      --base <text-free still> --out Cover.jpg \
      --headline "WHITE LADY NG|BALETE DRIVE?" --sub "Huwag lilingon sa salamin!"
  ```

  `"TOP|KEY"` = white top line + huge yellow key line; no `|` = one auto-fit yellow
  line. Text block bottom-anchors at y=1480.
- QC: exactly 1080×1920 · face visible, not covered · readable at mobile size ·
  inside safe area · no distortion/clutter · recognizable in center 3:4 crop ·
  represents the video. Full legacy: `docs/legacy-social-thumbnail.md`.
- **TikTok posting:** custom cover must be uploaded at post time via the Studio UI
  scripts — autotok `--cover` is broken (verified: auto-frame kept).

## 7. Audio (audio-engineering merged)

- Target loud dialogue; game audio preserved in gaming mode.
- Fades 0.25–0.3s default; hard cuts only on intentional edits.
- Watch clipping (peaks near 0 dBFS) — report it, don't silently normalize away intent.
- Music ducks under speech; never bury reactions.
- Josh practice: master **−14 LUFS**, voice forward, music picked from `Music/`
  first (show Josh the options), SFX placed on action/word moments (Hydra Python
  tools `studio/audio/hydra_sfx.py` + `hydra_mix.py`, or `kit/example/soldier/audio.py`
  pattern), verify SFX audible in QA. Horror adds two-layer Pinas ambience +
  legend signature SFX under the ambient bed. Full legacy: `docs/legacy-audio-engineering.md`.

## 8. Animation standards (mandatory — no slideshow)

Every frame must visibly live. A sequence of static storybook stills with only cuts
between them is a **defect, not a style** — Josh rejected exactly that
("pangit puro image walang animation", Ang Upuan ni Tatay R1). Apply ALL layers
below on every episode; verify with the §9 QA gate before calling anything final.

**Camera (always moving)**
- No locked-off shots: continuous push-in/pull-back/pan/roll in every shot
  (slow is fine; deliberate holds ≤0.7s only). Prefer true Blender camera moves
  per plate (real parallax: foreground moves faster than background); Canvas
  fallback: per-shot push/pan/roll transform in `frame()`.
- Use camera moves as transitions where possible (push through a doorway, whip
  pan, foreground wipe) instead of bare cuts.

**Character acting (always on)**
- Pass the per-frame **voice envelope** to `createFilm` (compute it from the
  narration MP3 in the renderer, as in `tools/render-ricks.mjs` final mode) and
  call `act.start(shot, frame)` for EVERY draw — including both sides of a
  dissolve (prev shot first, then current). Without envelope + start, acting.js
  stays off and poses freeze.
- Idle layer every frame: breathing bob/squash, blink schedule, look-at shifts,
  head-tilt sway.
- Lip-sync: mouth/viseme from envelope amount. Gesture cues timed to audio/story
  actions (serve the plate, straighten the slippers, raise the phone…) with
  anticipation + follow-through. `exprBlend` for expression/pose changes —
  never instant pose pops.

**Environment life**
- Everything present must move: rain streaks/droplets, candle/lamp flicker,
  string-light twinkle phases, steam from food, curtain/cloth sway, dust/fireflies,
  passing headlights. Subtle is fine — frozen is not.

**Transitions & canvas hygiene**
- Cross-dissolves ≥8 frames at shot changes (hard cuts ≤2 total per video, §9
  gate); apply the SAME camera transform to prev and current plates across the
  dissolve so frames never ghost-offset.
- Shared canvases (target, reflection/wet-reflection layers, glow, episode
  output) must be reset **and cleared** between paints — `reset()` alone does
  NOT clear pixels, and a leaked clip/filter/alpha from a previous shot's draw
  will haunt the next scene (Balete mirror + Upuan lessons).

**Verify before final**
- Check stills at shot starts/ends/mid-action (motion arcs, hands on props,
  feet planted) — not just mid-shot frames.
- Run the §9 QA motion gate. Moving area (≥30%) is the usual holdout: it needs
  big-area motion (real camera travel + large gestures), not just flicker.
  Fix failures or disclose them honestly — never claim PASS falsely.

## 9. QA gates (quality-inspection merged)

Before declaring any export ready, check:
- Black/blank frames, missing media, silent gaps > 2s
- Audio clipping and A/V sync drift
- Caption timing/position vs speech
- Export resolution/fps match preset; file integrity (ffprobe)
- Distinguish confirmed defects from subjective recommendations in reports.

Plus the RULEBOOK motion gate (mandatory):
`python3 tools/study/qa_motion.py <master.mp4>` — targets: ≥95% anything-moving,
≤4.5% dead, longest dead ≤0.7s, moving area ≥30%, composition change ≤2.2s,
≤2 hard cuts. **Fix failures or disclose them honestly in the report — never claim
PASS falsely.** Also: still from the middle of EVERY shot on a contact sheet before delivery.

## 10. Posting & scheduling (only on Josh's go)

- Queue: `brain/pending-uploads.json` items (approved + targets) → `python3 tools/auto_upload.py schedule`
  picks the next slot in the **21:00–24:00** Asia/Manila window; watchdog
  (`auto_upload.py watch`, lockfile single-instance) uploads at the slot with
  partial-progress saving + 15-min backoff retries. Reminder fires 20:55.
- **TikTok:** always `@aintjoshhh_` (autotok session `pinoy`, `TT_ACCOUNT=pinoy`)
  via Studio UI scripts in `tools/tiktok-auto-uploader/` (`ui_upload.py` custom
  cover → flip public; `ui_delete.py`, `ui_flip_public.py`). Never @projectzeroooo.
- **FB/IG:** `tools/meta-uploader/upload_meta_reel.py` (one Composer upload,
  FB Page + linked IG, custom cover, `META_TARGETS`).
- **YouTube:** only when Josh specifies (Publishing Automation server on :8787;
  +force-ssl scope verified for privacy flips/metadata).
- Normal-storytelling posts use the same targets/tools unless Josh says otherwise.

## 11. Asset map (where things live)

| Layer | Path |
|---|---|
| Locked narrator (Josh Option A, `josh_brand.js`) | `characters/josh_brand.js` |
| Human cast rig (new cast per episode) | `characters/rick.js` (+ `rick_ext.js`) |
| Monster rigs + catalog | `assets/monsters/` (`rig_kit.js`, `catalog.json`) |
| PH map zoom module | `assets/maps/ph_map.js` (+ `ph_earth.js`, `ph_streets.js`) |
| Tricycle prop | `assets/props/tricycle.js` |
| Episode template | `templates/script-template.txt` |
| Style/motion/QA scripts | `tools/study/qa_motion.py`, `RULEBOOK.md`, `docs/01_STYLE_BIBLE.md`, `docs/07_RICKS_DEEP_STUDY.md` |
| Thumbnail generator + font | `tools/make_thumbnail.py`, `tools/fonts/LilitaOne.ttf` |
| Renderers | `tools/render.mjs` (cloud stills), `tools/render_pc.mjs` (PC GPU frames), `tools/render_sample_pack.mjs` |
| 3D sets | `blender/` (set builder), `blender-mix/` (Eevee plate scenes) |
| Projects | `projects/<slug>/` (web/, data/, renders/, review/) |
| Horror research vault | `Horror-Content/` (bundled in skill; repo root in AiContent) |
| Preflight checker / skill zipper | `tools/check_tools.py`, `tools/make_skill_zip.py` |
| Character refs index / horror setup index | `CHARACTER-REFERENCES.md`, `HORROR-SETUP.md` (+ horror music `assets/audio/`) |
| Standalone kit example | `kit/example/soldier/` (story.js + audio.py pattern) |
| Full legacy skill texts | `docs/legacy-pinoy-urban-legends.md`, `docs/legacy-social-thumbnail.md`, `docs/legacy-caption-design.md`, `docs/legacy-audio-engineering.md`, `docs/legacy-storytelling.md`, `docs/legacy-quality-inspection.md` |

## Appendix — standalone kit path (upstream preserved)

1. Write approved narration in `script.txt`; use existing `voice.mp3` +
   `voice-timing.json` (skip standalone TTS/trimming/transcription, no extra paid takes).
2. `python3 tools/new_project.py <film>` once; work in `projects/<film>`;
   adapt `web/main.js`, author `web/story.js` from `story_reference.js`;
   design cast in `<film>_cast.js`; run `tools/build_toon.py projects/<film>`.
3. Storyboard stills (middle of every shot + key actions) → contact sheet approval.
4. SFX synthesized per action (see `kit/example/soldier/audio.py`), mixed under
   voice; verify nonzero cues; `python3 tools/captions.py voice-timing.json captions.ass`.
5. Render frames 30fps (`node ../../tools/render_pc.mjs frames 0-LAST`,
   LAST = ceil(duration×30)−1; Playwright + Edge/Chromium required), then
   `ffmpeg -framerate 30 -i …/f%04d.jpg -i mix.wav -vf "ass=captions.ass:fontsdir=tools/fonts,format=yuv420p" -c:v libx264 -c:a aac -movflags +faststart -shortest final.mp4`.
6. Verify with `qa_motion.py` + ffprobe before reporting completion.
