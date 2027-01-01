# Episode Plan — White Lady of Balete Drive (`UL-001`)

- **Skill:** `Skill/ricks-clip/SKILL.md` (locked defaults)
- **Dataset ID:** `UL-001` (Luzon · New Manila, Quezon City, Metro Manila · `14.6167° N, 121.0398° E`)
- **White Lady R1** follows [Josh’s selected turnaround](../../assets/monsters/references/balete_lady_turnaround_ref.png). Use [drawBaleteLady](../../assets/monsters/balete_lady.js) through [drawLadyShot](web/lady.js) in every appearance. Her ivory Filipiniana has butterfly sleeves, a split overskirt and scalloped hem. A gold rosary hangs at her neck. Long black hair and a sheer lace veil frame a smooth pale face with dark sockets and white eyes. Keep her blue-gray five-fingered hands empty throughout.
- **New Human Cast (`rick.js`, brand-new — NOT Josh, NOT Jun-Jun):**
  - **Mang Kardo** (40s–50s graveyard-shift QC taxi driver): faded mint-white short-sleeve polo driver shirt w/ chest pocket & ballpen, dark navy ID lanyard, blue-striped *bimpo* towel over left shoulder, stainless wristwatch on left wrist, tired mustache & eyebrows, dark slacks.
  - **FPV Arms-Only Match:** exact mint-white cuff rim + warm moreno forearms + stainless watch (left wrist) + knuckle/grip details (steering wheel, gearshift, door-lock switch, phone clock, flashlight, microfiber rag).
- **Intro / Narrator:** LOCKED Josh Option A (`Skill/ricks-clip/characters/josh_brand.js`, presenter-only, Shots `#01–#02` ONLY — NO SCP dossier / `EUCLID` / `Threat Level`).
- **Voice:** Kuya Pedro Penduko (`DxICOrDlizHfox9uSCDm`, Eleven v4, `s45/sim80/style20`, single web-UI take — 0 API credits). ~290 words (`~115–128s`, ≤150s hard cap).
- **Music:** `Music/ominous_horror_story_ambient.mp3` (`90.04s`, crossfade-looped, ducked ~20 dB under Kuya Pedro).
- **Target Upload Platforms (Pinoy page):** TikTok **`@aintjoshhh_`** + FB Page **`Joshhh`** + IG **`@ainttjoshh`** (**NO YouTube**), inside **`9pm–12am` (`21:00–24:00`)** window.
- **Ratio & Review:** Single `9:16` (`1080×1920`), **ordered frame-by-frame storyboard stills → Josh approval → direct `1080p30` final** (skip 480p preview).

---

## White Lady continuity

Call `drawLadyShot(g, shotNumber, { t, scale })` after translating to ground center. Pass time in seconds relative to the appearance. Clip to the reflective surface in #03, #18, #20 and #26. In #15 show just the veiled silhouette through the rear glass. The gold rosary on her gown and the cab’s hanging rosary are separate objects.

- [Turnaround](../../assets/monsters/samples/balete_lady_2d_turnaround.png) and [pose study](../../assets/monsters/samples/balete_lady_2d_stalk_sheet.png) show the new character. The reach pose is for rig testing only. Keep her arms down in the road scenes.
- Run `node Skill/ricks-clip/tools/render_balete_lady_2d.mjs` for the character samples and 4-second motion loop. The sample scale figure is a stand-in.
- Run `node Skill/ricks-clip/projects/balete-drive/tools/render_mirror_test.mjs` for the #20 lighting test at `Vids/Revision/balete-drive/white-lady-mirror.png`. The storyboard will use the Eevee cab set.

## 3 New Standing Rules Applied Explicitly

1. **Actual Philippine Map Zoom-In Transition (`assets/maps/ph_map.js` — NEW reusable module!):**
   - Accurate simplified vector silhouette of **Luzon, Visayas, Mindanao, Palawan, Mindoro, Panay, Negros, Cebu, Bohol, Samar, Leyte** + subtle dark-navy sea bathymetry/grid lines + Metro Manila inset glow.
   - Smooth `easeInOutCubic` / exponential camera zoom from **full Philippines** → **Luzon / Metro Manila** → **New Manila, Quezon City · Balete Drive (`14.6167° N, 121.0398° E`)** pulsing crimson/ice-blue pin + subtle rain/mist wipe straight into Plate `#01`.
   - Reusable for ALL future Pinoy Urban Legends episodes (just pass `{ lat, lon, label, sublabel, region }`).
2. **Rich Backgrounds & Dense 3-Layer Objects (`9` distinct Blender 4.1.1 Eevee 3D plates — meets `≥7–10` rule!):**
   - Every plate includes **foreground framing** + **midground lived-in QC props** + **background depth**. Max 2 consecutive cuts share the same static framing.
3. **First-Person POV (`FPV` arms-only) Immersion Angles (`6` dedicated shots!):**
   - Mang Kardo's forearms/hands ONLY entering from bottom frame (steering wheel, door lock, taxi meter, flashlight/backseat glance, slamming pedal/wheel escape, wiping fogged glass at dawn).

---

## 9 Distinct Blender 4.1.1 Eevee 3D Plates (`tools/render_bgs.py`)

| # | Plate File | Location / Angle | 3-Layer Lived-In Props & Details |
|---|---|---|---|
| 1 | `bg_balete_entry.jpg` | E. Rodriguez corner → Balete Drive wide entry | Wet reflective asphalt, glowing yellow streetlamp, *BALETE DRIVE / NEW MANILA* green metal street sign, corner *sari-sari* awning (closed steel roll-up + drink crates), parked tricycle w/ tarp, tangled electric poles/wires, distant lit mid-rise QC apartments, hanging foreground rain vines |
| 2 | `bg_mansion_gate.jpg` | Mossy Spanish-style ancestral gate & wall | Tall weathered adobe/concrete wall w/ broken-bottle tops, ornate rusted wrought-iron gate, brass mailbox, overgrown bougainvillea/fern clumps, drainage gutter w/ puddle, flickering warm wall sconce, shadowy garden palms behind |
| 3 | `bg_balete_tunnel.jpg` | Deep Balete Drive tree-canopy corridor | Massive overarching *balete* trunks & hanging aerial roots, narrow cracked curb, speed-bump paint, sagging utility wires, stacked hollow blocks/hazard cone beside sidewalk, misty receding streetlights, foreground hanging root/leaf frame |
| 4 | `bg_waiting_shed.jpg` | Empty rainy *barangay* waiting shed & lamppost | Corrugated *yero* waiting shed, painted concrete bench, peeling *No Parking* / barangay tarp posters, wet trash bin, fire hydrant, concrete bollard, puddle reflecting flickering sodium bulb, side-alley *eskinita* glowing dim orange |
| 5 | `bg_taxi_fpv_windshield.jpg` | **Interior FPV** looking over white QC taxi dashboard | Detailed dashboard silhouette, steering column housing, defroster vents, hanging plastic *sampaguita*/rosary air freshener, dashboard *No Smoking* sticker, side A-pillars, rainy windshield streaking neon/streetlight bokeh toward Balete canopy |
| 6 | `bg_taxi_rearview.jpg` | **Close interior** centered on wide rearview mirror + dim backseat | Framed overhead visor, fuzzy dice/rosary bead tip, dark vinyl backseat headrest/door card, rain-streaked rear glass reflecting distant amber streetlamp — clip the reflection from `drawLadyShot` inside the mirror glass. |
| 7 | `bg_taxi_meter_door.jpg` | **Side/low interior** looking across meter + passenger door lock | Classic glowing red LED taxi meter (`₱45.00`→escalating Canvas2D overlay), radio knobs, coin tray, manual door handle/lock pin, wet rain-beaded window glass showing glowing mansion gate outside |
| 8 | `bg_n_domingo_exit.jpg` | High-speed exit angle toward N. Domingo St. intersection | Brighter city intersection glow, traffic light (amber/red), distant jeepney taillight blur, pharmacy/bakery rolling shutters, overpass/flyover silhouette, steel guardrail, wet tire tracks & spray haze |
| 9 | `bg_dawn_gas_station.jpg` | **Dawn (`5:08 AM`)** 24-hour gas station / *panaderya* corner | Warm fluorescent canopy roof, fuel pumps, red/white bollards, steel trash bin, parked early-morning delivery motor, *panaderya* signage with warm bulb, wet concrete reflecting pale sunrise sky & pink-blue clouds |

*(Plus reusable `ph_map.js` Canvas2D sequence — full PH → Luzon/Metro Manila → Balete Drive `14.6167° N, 121.0398° E`!)*

---

## 26-Shot Ordered Storyboard Blueprint (aligned to ~120s Kuya Pedro MP3)

| Shot | Beat / Time (est.) | Plate / Visual | Camera / Angle | Motion & Overlay Details |
|---|---|---|---|---|
| `#01` | `0.0–2.8s` Josh intro | `bg_balete_entry` | Med-wide push-in | **LOCKED Josh Option A** (`josh_brand.js`) direct to camera in rain + headlights sweeping behind |
| `#02` | `2.8–6.0s` *"New Manila, QC"* | **`ph_map.js` zoom** | Full PH → Metro Manila → QC pin | Pulsing pin at `14.6167° N, 121.0398° E`, crisp `BALETE DRIVE · QUEZON CITY` callout, eased zoom + mist wipe |
| `#03` | `6.0–10.5s` Dread hook | `bg_taxi_rearview` | Tight mirror push | **HOOK PAYOFF TEASE:** pale eyes/veil flash inside rearview mirror with a cool rim. Use the same pose and time as #26. |
| `#04` | `10.5–14.5s` *"11:55 PM"* | `bg_balete_entry` | Wide low tracking | Clock stamp `11:55 PM`, white QC taxi (`Canvas2D` exterior sprite w/ glowing yellow top sign & wipers) rolling past *sari-sari* & tricycle |
| `#05` | `14.5–18.5s` Mansions & posts | `bg_mansion_gate` | Slow dolly right | Flickering warm sconce, wet bougainvillea swaying, rain streaks, distant shadow drifting behind wrought-iron bars |
| `#06` | `18.5–22.5s` *"1950s folklore"* | `bg_balete_tunnel` | Archway low-angle tilt | Subtle vintage film grain flash, the distant figure faces away under hanging roots, showing the pointed lace cape |
| `#07` | `22.5–25.0s` *"Tatlong rule"* | `bg_waiting_shed` | Static tension + zoom | Rain dripping off *yero* shed, title tag `3 RULES · BALETE DRIVE` |
| `#08` | `25.0–28.5s` Rule 1 | `bg_balete_tunnel` | High canopy angle | Clean Tagalog rule card **`RULE 1 · Huwag hihinto sa balete`** over live rain canopy |
| `#09` | `28.5–32.5s` Rule 2 | `bg_taxi_rearview` | Mirror macro angle | Rule card **`RULE 2 · Huwag sa rearview mirror`**; mirror glass fogs slightly |
| `#10` | `32.5–36.0s` Rule 3 | `bg_taxi_meter_door` | Side interior angle | Rule card **`RULE 3 · Huwag tatanungin`**; taxi meter hums dimly |
| `#11` | `36.0–40.5s` Stakes | `bg_mansion_gate` | Tilted Dutch-angle push | Abandoned taxi silhouette nose-against iron gate, hazard lights blinking amber, open driver door, empty interior |
| `#12` | `40.5–45.5s` `12:14 AM` Mang Kardo | **`bg_taxi_fpv_windshield`** | **FPV #1 (arms-only)** | Clock `12:14 AM`; Mang Kardo's **two forearms gripping steering wheel** (mint-white cuff + watch), rhythmic windshield wipers clearing rain |
| `#13` | `45.5–50.5s` Waiting lady | `bg_waiting_shed` | Windshield medium shot | White Lady in profile beside the waiting shed and *balete* trunk. Head bowed, eyes lowered, only the lace stirring. |
| `#14` | `50.5–54.5s` *"lumamig ang aircon"* | **`bg_taxi_meter_door`** | **FPV #2 (arms-only)** | Frost condensation creeping across glass; Mang Kardo's hand adjusting AC vent/wiping fog off wrist |
| `#15` | `54.5–59.0s` Rear glass darkens | `bg_balete_tunnel` | Rear-3/4 exterior drift | Taxi drives deeper under canopy; pale shadow flickers right behind the trunk glass |
| `#16` | `59.0–63.5s` `12:27 AM` Door lock | **`bg_taxi_meter_door`** | **FPV #3 (arms-only)** | Clock `12:27 AM`; door-lock pin snaps DOWN loudly on its own; Mang Kardo's hand recoils sharply |
| `#17` | `63.5–68.0s` Meter jumps | `bg_taxi_meter_door` | Extreme meter push | Red LED digits glitch & tick up fast (`₱65 → ₱110 → ₱180`) + heavy suspension bounce shake |
| `#18` | `68.0–73.0s` *"Kuya… sa dulo lang."* | `bg_taxi_fpv_windshield` | Tense forward gaze + breath | Fog cloud drifts past Mang Kardo's shoulder; wet pale veil edge brushes side mirror; **he refuses to look up** |
| `#19` | `73.0–77.5s` `12:43 AM` Flicker | `bg_balete_tunnel` | Dutch roll + strobe | Clock `12:43 AM`; overhead sodium lamp strobes ice-cold; White Lady faces the taxi in the middle of the road, gold cross visible, arms down (`loom`) |
| `#20` | `77.5–83.0s` Mirror reveal! | `bg_taxi_rearview` | Shock push-in | **CLIMAX SCARE:** Pale eyes snap open over three frames in the rearview mirror. Frame the smooth face with wet lace and let the cool eye glint fade. |
| `#21` | `83.0–87.5s` Slam lock & gas | **`bg_taxi_fpv_windshield`** | **FPV #4 (arms-only, shaky)** | One hand slams central lock, other yanks gearshift/wheel hard; intense speedometer/rain streak rush |
| `#22` | `87.5–93.0s` Escape to N. Domingo | `bg_n_domingo_exit` | Low chase angle | Taxi barrels into bright wet N. Domingo intersection, tire spray, amber traffic light, the back of her veil receding under the dark canopy |
| `#23` | `93.0–98.0s` `5:08 AM` Dawn | `bg_dawn_gas_station` | Wide calm crane-down | Clock `5:08 AM`; warm gas-station fluorescent canopy & pale sunrise, early *panaderya* bulb, taxi idling safely |
| `#24` | `98.0–103.5s` Empty backseat | **`bg_taxi_fpv_windshield` / `rearview`** | **FPV #5 (arms-only)** | Hand aims small flashlight into empty backseat (flush beam from lens tip!) — nobody there |
| `#25` | `103.5–110.0s` **Twist!** | `bg_taxi_rearview` | Macro slow push-in | **FPV #6 (hand wipes foggy mirror):** **wet 5-finger handprint INSIDE the rear glass** + **single white lace thread** hanging on headrest! |
| `#26` | `110.0–116.0s` **Loop seam** | `bg_taxi_rearview` | Exact match-cut → `#03` | Ghostly pale reflection flickers back as voice repeats *"huwag mong titingnan ang rearview mirror."* — seamless replay into `#03`! |

*(Exact timestamps retime 1:1 once Josh returns the single-take Kuya Pedro MP3 and we run Whisper/waveform alignment.)*

---

## Retention & Analytics Diagnosis (Swipe-Jail Check)

- **Previous 10 shorts:** FB weighted `% watched` = **`8.14%`** (~8s median watch); TikTok (`@aintjoshhh_`) = `3.1K` views (`96.9%` FYP) and **`0` comments**.
- **Fixes baked in:**
  1. **0–2s hook:** Josh stands inside wet neon-lit Balete Drive (live rain/wipers/headlights), immediate cut into **PH map zoom** → **mirror scare tease by ~6–10s**.
  2. **Middle retention:** **9 distinct Eevee 3D plates**, dense QC props, **6 FPV arms-only angles**, ≤0.5s narration pauses, visual cut/framing shift every ~2–3s.
  3. **End retention & comments:** Twist at ~85% (`5-finger handprint + white lace thread`) → **loop match-cut into `#03`**; `Caption.txt` asks concrete driver-choice comment question (*"Kung ikaw si Mang Kardo, hihinto ka ba o didiretso?"*).

---

## Audio & SFX Map (`−14 LUFS`, 48 kHz stereo)

- **Music bed:** `Music/ominous_horror_story_ambient.mp3` (crossfade-looped if >90s, ~−20 dB under Kuya Pedro, subtle swell at `#20` reveal & `#25` twist).
- **Layer 1 (Metro Manila rainy night ambience):** steady rain on windshield/roof, rhythmic wiper *thwump-squeak*, low idling taxi engine/cabin hum, distant city rumble/tricycle pass, dawn birds + *panaderya* morning hush at `#23`.
- **Layer 2 (Signature horror SFX from `Sounds/philippine-horror-sfx/` + Hydra):** `01_haunted_wind`, `04_ominous_heartbeat` (accelerates `#16→#20`), `05_ghostly_whisper_texture` (`"Kuya… sa dulo lang"`), `06_metallic_horror_impact` (door lock slam + mirror scare!), `07_suspense_riser`, `08_distant_thunder` (Balete entry + N. Domingo exit), `09_ghostly_swell`, `10_lonely_clock_ticks` (meter jump + midnight stamps), plus rubber tire screech at `#21–#22`.

---

## Next Steps (Awaiting Josh Stage 1 Go)

1. Josh selected the White Lady reference. Review the R1 render, episode plan and script before full production.
2. Generate the single-take **Kuya Pedro MP3** from [`narration-for-elevenlabs.md`](narration-for-elevenlabs.md) in the ElevenLabs web UI (0 API credits) and drop it here.
3. Once confirmed, I'll build **`assets/maps/ph_map.js`** (reusable!), **Mang Kardo cast + FPV arms sheet**, **all 9 dense Blender Eevee 3D plates**, and the **26-shot ordered storyboard** (`review/storyboard/board-01..03.jpg`) for your approval before rendering the direct `1080p30` final!
