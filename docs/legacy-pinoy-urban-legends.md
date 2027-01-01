---
name: pinoy-urban-legends
description: "Pinoy Urban Legends — Tagalog/Taglish survival-horror storytelling merging ricks-clip (LOCKED Josh Option A narrator intro, expressive rick.js cast, RULEBOOK motion gates, Lilita One captions, triple hooks) + its local monster library (hybrid 2D Canvas monsters on Blender Eevee 3D sets, two-layer SFX, swipe-jail loop endings; migrated 2026-12-31 from the retired Project Zero skill) + Horror-Content research vault. 2:00–2:30 max, Kuya Pedro voice, NO SCP dossier intro."
---

# Pinoy Urban Legends — Survival Horror (Tagalog/Taglish · Hybrid 2D + 3D)

Unified skill combining **`Skill/ricks-clip/`** (LOCKED Josh Option A presenter intro, character look, motion quality, captions, hooks, thumbnail script) and its local **`assets/monsters/`** library (migrated 2026-12-31 from the retired Project Zero skill: hybrid 2D-over-3D engine, articulated Canvas2D monster rigs, retention/loop rules), grounded in the **`Horror-Content/`** research vault.

Both source skills remain **intact** on disk for existing projects (e.g., `Project Zero - El Silbon`, legacy Filipino relationship clips). **New Pinoy urban legend episodes use this skill by default** — do not re-ask which skill to pick for Pinoy urban legends.

## Locked Defaults

| Setting | Value |
|---|---|
| **Language** | **Tagalog / Taglish** (audience: taga-Pinas) |
| **Voice (web UI only, 0 API credits)** | **Kuya Pedro Penduko — Gentle Storyteller** (`DxICOrDlizHfox9uSCDm`, Filipino, Eleven v4, **Stability 45% · Similarity 80% · Style 20%**). Never use foreign accent (e.g. Will) or Rudra on this niche. **Standing rule (2026-12-31):** check `brain/elevenlabs-accounts.json` (`brain/13-System/ElevenLabs Accounts.md`) & confirm balances with Josh first; analyze all logged accounts + reset dates (earliest reset first), **label the exact Gmail account on every part** in `narration-for-elevenlabs.md`, split parts-by-parts when balances are partial, update balances after each take, and stitch downloaded MP3s seamlessly. |
| **Intro & Branding (updated 2026-12-30)** | **NO SCP dossier intro** (no `ITEM #`, no `EUCLID`/`KETER`, no `Threat Level`). Open immediately with **LOCKED Josh Option A Classic Casual narrator** (`Skill/ricks-clip/characters/josh_brand.js`) saying **`"Hi, I'm Josh. Ngayon tatalakayin natin ang [topic]…"`** (customized per legend, presenter-only — never reused as a story character). |
| **Background Music** | **`Music/ominous_horror_story_ambient.mp3`** (`90.04s`, crossfade-looped when episode > 90s, ducked ~20 dB under Kuya Pedro, master −14 LUFS) — default horror bed; show `Music/` options whenever switching tracks. |
| **Target Length** | **2:00–2:30 MAXIMUM** (hard cap **150s**; ~250–310 Tagalog/Taglish words depending on pacing — always verify against real audio before final). |
| **Ratio & Output** | **9:16 Portrait 1080×1920 only**, 30 fps H.264/AAC, −14 LUFS. No 4:5/3:4 variants. |
| **Review Gate** | **Ordered frame-by-frame storyboard stills** (no 480p preview video to save usage) → approve → **direct 1080p30 final** + QA. |
| **Posting** | Handled by the owner's local system — not part of this skill (see `SKILL.md` §10). |

## What Comes From Where (No Duplication)

Reuse assets directly from the two intact skills instead of copying engines:

| Layer | Reused From | Path |
|---|---|---|
| Locked narrator intro (`josh_brand.js`, presenter-only) | `ricks-clip` | `Skill/ricks-clip/characters/josh_brand.js` |
| Human story cast rig (`rick.js` — new cast per episode) | `ricks-clip` | `Skill/ricks-clip/characters/rick.js` |
| Style bible, motion gates, QA script | `ricks-clip` | `Skill/ricks-clip/RULEBOOK.md`, `docs/01_STYLE_BIBLE.md`, `docs/03_HOOK_WRITING.md`, `docs/07_RICKS_DEEP_STUDY.md`, `tools/study/qa_motion.py` |
| Bundled font + thumbnail generator | `ricks-clip` / `social-thumbnail` | `Skill/ricks-clip/tools/fonts/`, `Skill/ricks-clip/tools/make_thumbnail.py`, `Skill/social-thumbnail/SKILL.md` |
| Hybrid engine pattern & monster rigs | `assets/monsters` (migrated) | `Skill/pinoy-urban-legends/assets/monsters/` (`rig_kit.js`, `catalog.json`, `blacklady.js`, `slenderman.js`, `grimreaper.js`, `minotaur.js`, `elsilbon.js`, `encanto.js`) |
| Reusable Philippine props | This skill | `Skill/pinoy-urban-legends/assets/props/tricycle.js` (`front`/`side`/`back` TMX + stainless sidecar + *sampaguita*, ref in `references/tricycle_turnaround_ref.png`) |
| Reusable Philippine map transition | This skill (build on next episode) | `Skill/pinoy-urban-legends/assets/maps/` (accurate PH archipelago/province outlines + region highlight + pulsing pin + eased zoom-in into the 3D scene plate) |
| Horror ambient music bed | Repo music library | `Music/ominous_horror_story_ambient.mp3` |
| Two-layer SFX | Repo audio tools + Pinoy horror pack | `Sounds/philippine-horror-sfx/` (10 MP3s), `studio/audio/hydra_sfx.py` (`--list`) + `studio/audio/hydra_mix.py`, `Sounds/toonstick-sfx/` |
| Caption waveform refinement | Repo tools | `tools/refine-captions.py` |
| Folklore research & fact-checking | Horror vault | `Horror-Content/README.md`, `Horror-Content/Urban-Legends/Asia/Philippines/`, `Horror-Content/Source-Links/` |
| Episode template | This skill | `Skill/pinoy-urban-legends/templates/script-template.txt` |

## Episode Format (Josh Topic Intro → Hook → Survival Story → Loop)

1. **Josh Topic Intro + PH Map Zoom-In Transition (0–6s, punchy, atmospheric right away):**
   - Start at frame 0 with **Josh** (`josh_brand.js`, locked Option A) against the legend's **authentic Pinoy night scene** (no black void, no slow stamp card):
     - *"Hi, I'm Josh. Ngayon tatalakayin natin ang [Pinoy urban legend / lugar]…"*
   - **Real-place PH Map Zoom-In Transition (standing rule, Josh 2026-12-30):** right on the place mention (e.g., *"sa Baclayon, Bohol"* / *"sa Tondo, Maynila"* / *"sa Baguio"*), cut/reveal an **actual, geographically accurate map of the Philippines** (dark nocturnal styling matching the episode palette, subtle grid/bathymetry, highlighted island/province, pulsing target pin + clean town/province label) and **smoothly zoom in (`easeInOutCubic` / exponential scale)** into that exact spot — passing through a brief mist/cloud push directly into the opening 3D Eevee scene plate!
   - Keep the entire intro + map zoom crisp (~5–7s total) so swipe-jail viewers immediately see **where it is in the Philippines** AND drop straight into the dread hook.
2. **Sharp Dread Hook (5–10s):**
   - One chilling Tagalog warning/paradox line tied to the legend (e.g., *"Kapag tumirik ang tricycle mo sa tapat ng balete sa Baclayon… at may tumugtog sa hatinggabi… huwag kang lilingon."*).
3. **Fast Explain + 3 Survival Rules (show, don't dump lore):**
   - One brief authentic folklore description, **3 survival rules max**, and one-line stakes (what happened to the last person).
   - Minimal dead air (≤0.5s pauses except max 2 deliberate beats); visual change every 2–3s.
4. **Walk-In & Night Escalation (Pinas origin-world matched):**
   - Survivor (brand-new `rick.js` Filipino cast — **never** Josh, never reused cast) enters the legend's **authentic Philippine setting** with a bobbing flashlight (beam emerges flush from the circular lens tip along barrel angle).
   - Clock markers every beat (`11:52 PM.`, `12:18 AM.`, `12:31 AM.`, `12:41 AM.`), rule tests with consequences, monster states escalating: **far silhouette → mid reveal → close encounter**.
5. **Payoff (~80–85%) & Seamless Loop Ending:**
   - Land the main scare/twist/dawn resolution by ~80–85% of runtime (survived or fail-state — fail-state often hits harder).
   - **Loop into the warning/hook:** final composition, spoken line, and sound motif echo the dread warning so viewers replay seamlessly (short comment-trigger question & `"Follow ka."` / next-legend CTA in `Caption.txt` or a tight final beat).

## Research & Fact-Check Gate (`Horror-Content/`)

Before drafting any new Pinoy urban legend:
1. Check `Horror-Content/README.md`, `Philippines-Urban-Legends-Master-Dataset.md`, and `Horror-Content/Urban-Legends/Asia/Philippines/` for existing entries to prevent duplicates.
2. Research the Philippine origin, regional variations, earliest documented mentions, and reported encounters; save URLs/dates in `Horror-Content/Source-Links/` and fill the legend entry.
3. Separate **documented history / folklore tradition** from **fictional survival adaptation**. Never invent real eyewitness quotes, dates, or news events.
4. Posting/scheduling is the owner's local system, not this skill — skip queue checks here; deliver the packaged final and hand off (SKILL.md §10).
5. Check the last 10 shorts' retention drop zone (start / middle / end) per `Horror-Content/Performance/Audience-Feedback/Swipe-Jail-Analysis-2026-12-30.md` before locking the script; log a 1-line diagnosis in the episode's brain note.

## Monster & Origin-World Workflow

- **Match the Philippine world 100%:** Match sets, props, costumes, vehicles, signage, lighting, and title treatment to the legend's exact Pinoy context (e.g., Baclayon, Bohol → coral-stone wall/church plaza, *poblacion* provincial road, coconut palms, *kawayan* fence, *bahay-kubo*, *capiz* house, tricycle, giant *balete/dakit*; Balete Drive → Quezon City road, streetlights, taxi; Tondo → rooftops/*yero*, *eskinita*, sodium lamps; rural *aswang*/*tikbalang* → bamboo grove, dirt path, *lampara*).
- **Check `Skill/pinoy-urban-legends/assets/monsters/catalog.json` first:**
  - Existing match → reuse (e.g., `drawWhiteLady` in `blacklady.js` can serve as a White Lady base with Josh's approval).
  - **Missing Pinoy creature** (e.g., *Encanto*, *Tikbalang*, *Kapre*, *Manananggal*, *Tiyanak*, *Sigbin*, *Pugot-Ulo*) → **follow the New Monster Workflow:**
    1. **Ask Josh for a reference image FIRST** before writing any monster code (unless already attached or Josh tells us to design an original rig).
    2. Build as a pure 2D articulated Canvas2D ES module at `Skill/pinoy-urban-legends/assets/monsters/<slug>.js` using `rig_kit.js` (ground-center `(0,0)`, up = `-y`, views `front/side/back/stalk`, poses `idle/stalk/reach/loom/freeze`, crisp ink contour + rim glow + continuous animation). **NO 3D monster models, NO `rick.js` bean-head monsters.**
    3. Render the 4-piece verification pack (`turnaround`, `stalk_sheet`, `night`, 4s `stalk.mp4`), visually inspect with `read_file`, fix seams/floating joints.
    4. Register in `Skill/pinoy-urban-legends/assets/monsters/catalog.json` with `environment` and `encounter` fields (dossier metadata optional/legacy only — not rendered on screen in this skill).

## Visual, Motion & Audio Standards

- **Hybrid 2D-on-3D:** `josh_brand.js` (intro/narrator only) + `rick.js` humans + Canvas2D monster rig composited over **Blender 4.1.1 Eevee 3D Pinas plates** (`web/bg/bg_*.jpg`, 65%/24 samples for storyboard stills, 100%/32+ for final) rendered via `tools/blender.sh`.
- **Rich background & object density (standing rule, Josh 2026-12-30: *"damihan mo yung background at object para dili boring tignan"*):**
  - Build **≥7–10 distinct Eevee 3D plates / camera angles** per ~2-min episode (avoid repeating the same 4–5 plates across most cuts; give rule demos, flashbacks, reveals, and approach/escape beats dedicated angles or spots).
  - Dress every plate in **3 layers** with authentic, lived-in Pinoy props (no bare roads, empty walls, or sparse sky): **foreground framing** (hanging vines, leaves, posts, railings, doorway edges, tall *cogon* grass), **midground props** (*sari-sari* clutter, wooden benches, plastic chairs, crates, *sampayan*, *bayong*, parked bikes/tricycles, *kapilya*/shrine candles & offering bowls, painted barangay signs, utility poles & sagging wires, bamboo fences, stone walls, potholes/puddles, *lampara*), and **background depth** (distant rooftops, lit *capiz* windows, palms/bamboo, utility towers, clouds/stars, haze).
  - At storyboard review, check that **no more than 2 consecutive cuts** share the same static framing without a clear angle change, foreground element, or new prop/action.
- **First-person POV (arms-only) angles (standing rule, Josh 2026-12-30):** Weave **FPV shots showing only the survivor's forearms/hands** entering from the bottom edges into key immersion beats (walking into the dark, aiming a bobbing flashlight, gripping tricycle handlebars, opening a door, holding a key/clue/phone, shielding face, running). Match sleeve color, cuffs, skin tone, and accessories 1:1 to the episode's `rick.js` survivor (never Josh's sleeves), with breathing/step bob, wrist sway, and flush flashlight beam from the lens tip.
- **Lighting & Color:** ≥4 hue families where night allows (moon/streetlight cool blue, warm flashlight/headlight/*lampara*, monster signature rim glow, Pinoy practical accents). Faces stay crisp unlit white + screen-blend face glow `0.4` at final.
- **Drafts use the real pipeline:** Even first-pass storyboards use `josh_brand.js`, the episode's actual `rick.js` cast, Canvas2D monster, Eevee Pinas sets, and Lilita One captions.
- **Motion gates (`Skill/ricks-clip/RULEBOOK.md`):**
  - Stack ≥4 of 7 motion layers per shot (camera, character pose/expression blend, secondary hair/cloth/root/foliage, props/flashlight, atmosphere/fog/dust/fireflies, lighting flicker, foreground parallax).
  - Composition change ≤2.2s, ≥95% moving frames, ≤4.5% dead, longest dead ≤0.7s, ≤2 hard cuts.
  - No empty shots, no parked linear camera, no hat-only / cropped-face / body-part-only frames, no camera through walls.
- **Audio (two-layer SFX + horror ambient bed, never plain VO):**
  - Music bed: **`Music/ominous_horror_story_ambient.mp3`** (crossfade-looped if runtime > 90s, ~20 dB under voice, ducked with subtle vocal-pocket EQ; slight swell on transitions/scare pauses).
  - Layer 1: **Pinas environment ambience** (*kuliglig*/crickets, distant dog bark, wind through bamboo/balete leaves, tricycle engine/stutter, tin-roof rain, wooden creaks).
  - Layer 2: **Legend signature SFX** (e.g., distant muffled music/whisper, branch rustle, heavy footsteps, heartbeat on close encounters).
  - Master **−14 LUFS**, no clipping.

## Pipeline (Per Episode)

1. **Legend + Research + Plan Gate:** Check `Horror-Content/` (prevent duplicates, gather sources), look up/queue monster in `catalog.json`, build concrete production plan (Pinoy environment, cast, plates, shot list, audio bed, fact-check boundary). Josh approves.
2. **Script & Account-Assigned Copy File:** Draft using `Skill/pinoy-urban-legends/templates/script-template.txt` (2:00–2:30 max, **Josh topic intro → Hook → Fast Explain + 3 Rules → Walk-in → Escalation → Payoff → Loop**). **Read `brain/elevenlabs-accounts.json` and confirm remaining credits / any new Gmail accounts with Josh FIRST** (standing rule, 2026-12-31), then save `narration-for-elevenlabs.md` with Kuya Pedro header (`DxICOrDlizHfox9uSCDm`, Eleven v4, s45/sim80/style20, tone-tagged spoken Tagalog/Taglish — zero scene labels). Analyze all logged accounts + reset dates (earliest reset first) and **put the exact Gmail account instruction + char count (incl. `[tone tags]`, spaces, CRLF) on every part** (one take if one account covers it, clean beat-boundary split across leftover balances otherwise). Josh generates the MP3 part(s) in ElevenLabs web UI (0 API credits).
3. **Design Sheets Gate:** Brand-new `rick.js` Pinoy cast sheet + locked Josh intro confirmation + monster turnaround/states (saved or newly approved via New Monster Workflow) → Josh approves.
4. **Blender 3D Pinas Plates & Assets:** Render **≥7–10 distinct, richly dressed** Philippine Eevee sets/angles (3-layer depth + lived-in Pinoy props, `65%/24` samples for storyboard), assemble `Skill/pinoy-urban-legends/projects/<slug>/`.
5. **Ordered Frame-by-Frame Storyboard (Approval Gate):** Numbered 1080×1920 stills in timeline order (Josh intro frame, **PH map overview + zoomed-in pin transition frames**, hook, every shot incl. **FPV arms-only immersion angles**, key reveals/actions, dawn/twist, loop seam) with Lilita One captions placement. Revise only affected panels. **Skip 480p preview video.**
6. **Archive Audio & Prep Approved Edit:** Save raw ElevenLabs MP3 part(s) byte-identical in `Narration/<slug>/` (e.g. `part1.mp3`, `part2.mp3`, …) alongside script/settings/timings; when split across multiple Gmail accounts, seamlessly stitch/concatenate them (loudness-matched, natural beat pause) into one clean combined take before alignment. Refine word timings on the waveform (`tools/refine-captions.py`). Confirm total ≤150s. Mix `Music/ominous_horror_story_ambient.mp3` (crossfade-looped if >90s) + two-layer SFX (−14 LUFS).
7. **Direct 1080p30 Final & QA:** Re-render plates at 100%/32+ samples → render 1080×1920 @ 30fps master (face glow `0.4` + burned 1-word Lilita One captions at `y=1680`). Produce package in `Vids/Final/<Episode>/`:
   - `<Episode>-1080p30.mp4` (master)
   - `Extras/<Episode>-Share-1080p30.mp4`
   - `Extras/Cover.jpg` (1080×1920 universal cover via `Skill/social-thumbnail/SKILL.md` + `tools/make_thumbnail.py`, Tagalog 3–7 word `TOP|KEY` headline inside `x=90–990, y=260–1500`)
   - `Extras/Caption.txt` (Tagalog question title + 1–2 line hook + brief folklore-inspired disclaimer + comment-trigger question + **5 hashtags**, e.g. `#PinoyUrbanLegends #Baclayon #Bohol #TagalogHorror #KwentoNgKatatakutan`)
   - `Extras/<Episode>.srt`
   - Run `python3 studio/ricks-clip/tools/study/qa_motion.py <master.mp4>`, verify ffprobe duration (≤150s), H.264/AAC stream match, −14 LUFS, caption sync/contrast, and cover QC checklist. Fix or disclose any issues.
8. **Cleanup, Logging & Upload Prep:** Keep raw audio + aligned timings in `Narration/<slug>/`, final package in `Vids/Final/<Episode>/`, and storyboard stills in `review/`. Remove temp render caches (OS-detected temp dir, never hardcoded paths). Log results/metrics in `brain/BRAIN.md` + `brain/11-Studio/Projects/<Title>/`, update `Horror-Content/`, run `npm run graphify`, and hand the package off for posting (posting/scheduling lives in the owner's local system, not this skill).
   - **TikTok custom cover rule:** the published post must use the package's custom `Cover.jpg` via the owner's posting flow — never a random auto-frame (there is no reliable `--cover` shortcut; verify the custom cover landed before going public).
