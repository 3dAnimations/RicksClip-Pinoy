# Production Plan — Haunted Balete Tree of Baclayon (`UL-008`)

**Date:** 2026-12-30  
**Status:** **DELIVERED (2026-12-30)** — Final `1080p30` package in `Vids/Final/Pinoy-Urban-Legends-Balete-Baclayon/` (`116.00s` / `3,480` frames, `−14.12 LUFS` / `−1.00 dBTP`, **motion QA 7/7 PASS**, Cover QC 7/7, 71-group overlap-free SRT, Caption.txt)  
**Visual Mode:** Project Zero classic **hybrid 2D-Canvas-on-3D-Eevee** (reverted from experimental full-3D per Josh: *"stick nalang tayo sa old design ng projectzero"*)  
**Skill:** `Skill/ricks-clip/SKILL.md` (Tagalog/Taglish · Hybrid 2D Characters + Blender Eevee 3D Pinas Sets)

---

## 1. Episode Summary & Format

- **Title (working):** *Kakayanin Mo Bang Makaligtas sa Balete ng Baclayon?*
- **Target length:** **1:54.91 (`114.91s` exact Kuya Pedro take)** — comfortably under the **2:30 / 150s** hard cap! (Archived byte-identical at `Narration/balete-baclayon/ElevenLabs_2026-12-30_KuyaPedro-original.mp3`, sha256 `8851d81f…`)
- **Format:** **NO SCP dossier intro** (`EUCLID` / `Threat Level` / `ITEM #` removed per Josh 2026-12-30)
  - Opens directly with **Josh (`josh_brand.js`, LOCKED Option A)** saying: *"Hi, I'm Josh. Ngayon tatalakayin natin ang mga encanto ng Baclayon."*
- **Ratio & Output:** **9:16 Portrait `1080×1920` @ 30 fps**, H.264 + AAC, −14 LUFS
- **Voice:** **Kuya Pedro Penduko — Gentle Storyteller** (`DxICOrDlizHfox9uSCDm`, Eleven v4, Stability `45%` · Similarity `80%` · Style `20%`, web UI single take, 0 API credits) — copy file: `narration-for-elevenlabs.md`
- **Background Music:** **`Music/ominous_horror_story_ambient.mp3`** (`90.04s`, 44.1 kHz stereo, sha256 `5a4f3d54…`) — crossfade-looped seamlessly to cover the full episode (~4–6s equal-power crossfade), ducked ~20 dB under Kuya Pedro, subtle vocal-pocket EQ + swell on silence/scare transitions.
- **Fact-Check Boundary:** Clearly labeled as a **fictional survival adaptation inspired by Boholano folklore** (Cecilio Putong, *Bohol and Its People*, 1965). Do not claim Jun-Jun's fictional encounter happened historically; keep Carmen's marching-band anecdote separate from Baclayon's verified *poblacion* *balete* reference in `Horror-Content/Urban-Legends/Asia/Philippines/Philippines-Haunted-Balete-Tree-of-Baclayon.md`.

---

## 2. Swipe-Jail Retention Design

Based on `Horror-Content/Performance/Audience-Feedback/Swipe-Jail-Analysis-2026-12-30.md` (first 10 shorts lose ~70% early; ~8s avg watch):
- **0–5s Start fix:** No black void or 19s dossier delay — frame 0 is **live moonlit Baclayon *balete* + Josh** immediately delivering the topic line, hard-pushing into the tricycle/balete dread hook at 5s.
- **Middle fix:** Fast 3-rule explain, pauses capped at ≤0.5s (1–2 deliberate silence beats only: kuliglig stops + music cuts out), visual composition changes ≤2.2s.
- **End fix:** Dawn payoff + fresh-leaf key twist lands around ~85–90%, then **match-cut loop seam** straight back into the opening balete/headlight warning line.

---

## 3. Cast & Character Plan

| Role | Rig | Rules / Visual Notes |
|---|---|---|
| **Josh (Narrator / Intro ONLY)** | `Skill/ricks-clip/characters/josh_brand.js` | **LOCKED Option A Classic Casual** — appears at 0–5s (and optional brief corner/outro reaction if needed). **Never** reused inside the story. |
| **Jun-Jun (Survivor, NEW cast)** | `Skill/ricks-clip/characters/rick.js` | Early-20s Boholano tricycle driver — faded slate/yellow shirt, white *bimpo* towel over shoulder, dark shorts, rubber *tsinelas*, pocket LED flashlight (volumetric beam **flush from circular lens tip**). Design sheet approved before scene build. |
| **Mga Encanto ng Baclayon (Entity)** | New pure-2D Canvas rig `Skill/ricks-clip/assets/monsters/encanto.js` (via `rig_kit.js`) | **PENDING GATE:** Need Josh's reference image OR confirmation to design an original tall faceless *encanto* shadow figure (moss-bark/root silhouette, pale blue-green moonlight rim glow, floating elongated limbs, zero `rick.js` bean-head). Save turnaround/motion/night pack + register in `catalog.json`. |

---

## 4. Authentic Pinoy 3D Background Plates (Blender 4.1.1 Eevee)

100% **Baclayon, Bohol** provincial feel — zero Western pine forests or Gothic castles:
*(65% / 24 samples for storyboard stills → 100% / 32+ samples for final)*

1. **`bg_baclayon_road.jpg`** — Provincial asphalt-to-dirt road ~3 km from *poblacion*: coconut palms, *kawayan* bamboo fence, *bahay-kubo* silhouette, parked Pinoy tricycle with sputtering yellow headlamp, moonlit haze.
2. **`bg_balete_wide.jpg`** — Giant wide-spreading *balete* (*dakit*) strangler fig arching over the road, thick mossy trunk, hanging curtains of aerial roots, cool indigo Bohol night sky + glowing moon + ground mist.
3. **`bg_balete_roots.jpg`** — Tight atmospheric angle inside/facing the hanging root curtain and dark trunk cavity (where music emanates and tall silhouettes emerge).
4. **`bg_coral_wall.jpg`** — Old Spanish-era coral-stone wall corner, warm sodium/bulb wooden streetlight, ancestral house with *capiz* shell windows (used for Rules / Stakes flashback framing).
5. **`bg_baclayon_church_dawn.jpg`** — Baclayon coral-stone church facade & plaza in cool-to-golden `5:14 AM` dawn light (safe ending + clenched fist leaf twist).

---

## 5. Shot-by-Shot Storyboard Map (~20–24 stills, 1080×1920)

*(Timecodes are estimates until Kuya Pedro MP3 is aligned with `tools/refine-captions.py`)*

| # | Est. Time | Plate / Set | Action & Camera (≥4 motion layers per shot) | Spoken Beat |
|---|---|---|---|---|
| 1 | 0:00–0:03 | `bg_balete_wide` | **Josh Option A** center-lower, smooth entrance wave + breathing + blinks; mist, swaying roots, moon halo, fireflies drifting behind | *"Hi, I'm Josh."* |
| 2 | 0:03–0:05 | `bg_balete_wide` | Push past Josh toward glowing dark roots; slight zoom + camera drift | *"Ngayon tatalakayin natin ang mga encanto ng Baclayon."* |
| 3 | 0:05–0:08 | `bg_baclayon_road` | Cold dread hook: tricycle stalls, headlamp flickers, dust particles drift | *"Kapag tumirik ang tricycle mo sa tapat ng balete sa Baclayon…"* |
| 4 | 0:08–0:11 | `bg_balete_roots` | Subtle shadows shift behind hanging aerial roots; eerie blue-green rim flicker | *"…at may tumugtog sa hatinggabi… huwag kang lilingon. Kapag huminto ang musika — nakita ka na nila."* |
| 5 | 0:11–0:16 | `bg_baclayon_road` | Clock text `11:52 PM` — wide pan across niyog, *kawayan*, *bahay-kubo*, coral wall | *"11:52 PM. Tatlong kilometro mula sa poblacion ng Baclayon, Bohol."* |
| 6 | 0:16–0:21 | `bg_coral_wall` | Tracking shot past *capiz* window & coral wall, warm bulb swinging gently | *"Madilim ang daan — puro niyog, kawayan, bahay-kubo, at lumang pader na koral."* |
| 7 | 0:21–0:26 | `bg_balete_wide` | Tilt up the massive strangler *balete* (*dakit*) canopy | *"Sa kanto, nakatayo ang higanteng balete — o dakit. Tirahan daw ng mga encanto."* |
| 8 | 0:26–0:30 | `bg_balete_roots` | Rule 1 card graphic + Jun-Jun stepping near root edge, palms pressed | *"Una: 'Tabi-tabi po' bago umapak sa ugat."* |
| 9 | 0:30–0:35 | `bg_balete_roots` | Rule 2: hand hovering away from leaf / beam aimed DOWN at ground | *"Pangalawa: huwag pipitasin ang dahon, at huwag itututok ang ilaw sa loob ng puno."* |
| 10 | 0:35–0:39 | `bg_baclayon_road` | Rule 3: silhouette looking forward down road, refusing to stop | *"Pangatlo: kapag may tugtog o tumawag sa'yo — huwag hihinto."* |
| 11 | 0:39–0:44 | `bg_coral_wall` | Stakes: distant empty road figure sitting dazed under streetlight flicker | *"Ang huling sumagot? Natagpuang tulala sa tabi ng daan. Hindi na nagsalita."* |
| 12 | 0:44–0:49 | `bg_baclayon_road` | Clock `12:18 AM` — tricycle engine coughs/dies; Jun-Jun climbs down w/ flashlight | *"12:18 AM. Namatay ang tricycle ni Jun-Jun."* |
| 13 | 0:49–0:54 | `bg_balete_roots` | Close-mid Jun-Jun whispering *"Tabi-tabi po…"* — breath/mist & warm beam bounce | *"'Tabi-tabi po…' bulong niya."* |
| 14 | 0:54–0:58 | `bg_balete_wide` | **Audio drop beat:** leaves freeze, fireflies hang, deep dread pause | *"Tumahimik ang kuliglig. Tumahimik ang mga aso."* |
| 15 | 0:58–1:02 | `bg_balete_roots` | Subtle harmonic ripples drift from inside the mossy trunk | *"Tapos — mahinang tugtog mula sa loob ng mga ugat."* |
| 16 | 1:02–1:07 | `bg_baclayon_road` | Clock `12:31 AM` — shaky ignition key turn close-up, headlight pulses dim | *"12:31 AM. Ayaw umandar ng susi."* |
| 17 | 1:07–1:13 | `bg_balete_roots` | **First shadow:** tall faceless Encanto between vines, blue-green rim glow | *"Isang matangkad na aninong walang mukha ang nakatayo sa pagitan ng baging."* |
| 18 | 1:13–1:19 | `bg_baclayon_road` | OTS Jun-Jun tense profile, sweat drop, gripping flashlight tight — doesn't turn | *"'Jun-Jun…' bulong ng hangin. Hindi siya sumagot. Hindi lumingon."* |
| 19 | 1:19–1:24 | `bg_balete_wide` | Clock `12:41 AM` — hanging aerial roots whip/sway unnaturally | *"12:41 AM. Umugoy ang mga ugat — kahit walang hangin."* |
| 20 | 1:24–1:30 | `bg_balete_roots` | **Scare cut:** music swells then DEAD STOP; multiple Encanto silhouettes step forward | *"Lumakas ang tugtog… tapos biglang tumahimik. Lumabas ang mga anino sa dilim."* |
| 21 | 1:30–1:38 | `bg_baclayon_road` | Dynamic side-tracking run — Jun-Jun sprints clutching *tsinelas*, heavy steps behind | *"Tumakbo si Jun-Jun pabalik sa poblacion, hawak ang tsinelas, habang may yabag sa likod niya."* |
| 22 | 1:38–1:45 | `bg_baclayon_church_dawn` | Clock `5:14 AM` — golden-blue dawn over Baclayon coral-stone church, relief breath | *"5:14 AM. Ligtas siya sa tapat ng simbahan ng Baclayon."* |
| 23 | 1:45–1:54 | `bg_baclayon_church_dawn` | Tight payoff: clenched fist opens — fresh green *balete* leaf tucked on tricycle key | *"Pero pagbuka niya ng kamao — may sariwang dahon ng balete sa susi ng tricycle."* |
| 24 | 1:54–2:00 | `bg_balete_roots` | **Loop seam:** hard match-cut back to Shot #3/#4 framing + faint distant music sting | *"Kaya sa hatinggabi… Kapag tumirik ang tricycle mo sa tapat ng balete sa Baclayon… huwag kang lilingon."* |

---

## 6. Two-Layer SFX + Music Mix Plan (`−14 LUFS`)

- **Music bed:** `Music/ominous_horror_story_ambient.mp3` (90.04s crossfade-looped to cover `114.91s`, `-20 dB` under voice, `-4 dB @ 2.2 kHz` pocket EQ, gentle ducking, rises gently at dead-stop tension beats).
- **Custom Horror SFX Pack (`Sounds/philippine-horror-sfx/`):**
  - `01_haunted_wind.mp3` — ambient night wind bed (quiet loop around the *balete* road & root curtain)
  - `10_lonely_clock_ticks.mp3` — subtle clock markers (`11:52 PM`, `12:18 AM`, `12:31 AM`, `12:41 AM`)
  - `08_distant_thunder.mp3` — distant Bohol storm rumble behind rules/stakes & escalation
  - `07_suspense_riser.mp3` — rising tension into first shadow reveal & root sway
  - `05_ghostly_whisper_texture.mp3` — under *"Jun-Jun…" bulong ng hangin*
  - `09_ghostly_swell.mp3` — eerie *encanto* reveal / leaf-on-key twist sting
  - `04_ominous_heartbeat.mp3` — panic pulse during stalled ignition through sprint
  - `03_distant_footsteps.mp3` — heavy steps behind Jun-Jun on the run back to *poblacion*
  - `06_metallic_horror_impact.mp3` — dead-stop music cut / scare impact / loop hit
  - `02_creaking_door.mp3` — wooden/root creak accents (optional pitch-lowered)
- **Layer 1 — Pinas night ambience (`hydra_sfx.py` / `Sounds/toonstick-sfx/`):** *kuliglig* crickets (suddenly muted when *"Tumahimik ang kuliglig"* hits!), distant barking village dog, tricycle engine sputter + stall + ignition clicks, dawn rooster/distant church bell at 5:14 AM.
- **Layer 2 — Legend signature SFX:** eerie muffled distant music echo inside the *balete* roots (fading to dead silence at the scare cut).

---

## 7. Thumbnail, Caption & Delivery Package

- **Output folder:** `Vids/Final/Pinoy-Urban-Legends-Balete-Baclayon/`
- **Cover (`Extras/Cover.jpg`, `1080×1920`, `tools/make_thumbnail.py`):** Giant mossy *balete* + shadowy glowing *Encanto* looming behind panicked Jun-Jun + flashlight beam. Headline (`TOP|KEY`, safe area `x=90–990, y=260–1500`): `"BALETE NG BACLAYON|HUWAG LILINGON"` + sub `"Tatlong rule. Isang gabi."`
- **Caption (`Extras/Caption.txt`):**
  - Tagalog hook title + short description + **folklore-inspired disclaimer** (*"Fictional survival story na hango sa tradisyong Boholano (Cecilio Putong, Bohol and Its People, 1965)."*) + comment question (*"Nakaranas ka na bang dumaan sa malaking balete sa hatinggabi?"*) + 5 hashtags: `#PinoyUrbanLegends #Baclayon #Bohol #TagalogHorror #KwentoNgKatatakutan`
- **TikTok upload:** via `tools/tiktok-auto-uploader/ui_upload.py` (custom cover preserved; NOT `autotok --cover`). Window: `9pm - 12am` (`21:00–24:00`).

---

## 8. Remaining Gates (Execution Order)

1. **Encanto reference image** (or confirm original tall faceless shadow *encanto* Canvas2D rig design)
2. **Approve Plan** (Kuya Pedro single-take MP3 ✅ received & archived at `114.91s`; `ominous_horror_story_ambient.mp3` ✅ saved; `Sounds/philippine-horror-sfx/` ✅ extracted)
3. Align Kuya Pedro word timings (`tools/timing.py` + `tools/refine-captions.py`) → build `encanto.js` rig (4-piece pack) + `jun_jun` cast sheet + 5 Blender Eevee **Baclayon** plates (`65%/24`)
4. Ordered 24-still storyboard (`review/`) with real aligned timecodes → **Josh approves once** (no 480p preview video)
5. Mix `ominous_horror_story_ambient.mp3` + `Sounds/philippine-horror-sfx/` + Pinas Hydra SFX → **direct `1080p30` final** + QA (`qa_motion.py`, LUFS, caption sync, cover QC) → cleanup & log.
