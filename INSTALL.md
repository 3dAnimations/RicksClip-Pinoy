# Install — what you need to run this skill

Tested workflow: **Windows first** (Edge GPU render), macOS/Linux also work via
Chromium/Playwright. A GPU is strongly recommended (Blender EEVEE sets +
WebGL frame render).

## 0. Preflight — check first, ask before installing

```bash
python3 tools/check_tools.py            # check only — installs nothing
python3 tools/check_tools.py --json     # machine-readable results
```

This verifies every required tool below (Python, Node, ffmpeg+libass,
Blender, browser, playwright, Python packages) plus the bundled files.
If something required is missing, the AI must ask the user first —
"Recommended to install: \<tool\> — install now? (yes/no)" — and only
install after a yes. On a yes, this also works:

```bash
python3 tools/check_tools.py --install-deps   # pip deps + npm playwright pkg
```

`--install-deps` never installs system tools (Node/Blender/ffmpeg/browser)
and never uses sudo — those are listed with their official source in §1.

## 1. Core tools

| Tool | Why | Install |
|---|---|---|
| **Python 3.10+** | All `tools/*.py`, Blender set scripts, QA gate | python.org / `apt install python3` / `brew install python` |
| **Node.js 18+** | Frame rendering (`tools/render_pc.mjs`, `render.mjs`) | nodejs.org |
| **Blender 5.3.1** (current; render scripts also run on legacy 4.1.1) | 3D sets, EEVEE/Eevee Next (`blender/`, `blender-mix/`) | blender.org — verify: `blender --version` |
| **ffmpeg** (with **libass**) | Voice tightening, timing fallback, final mux + caption burn-in (`ass` filter) | ffmpeg.org / `apt install ffmpeg` / `brew install ffmpeg` — verify: `ffmpeg -filters \| grep ass` |
| **Chromium/Editor browser** | Renders the canvas frames | Windows: Microsoft Edge is used automatically. Else Brave, or `npx playwright install chromium` |

## 2. Python packages

```bash
pip install pillow numpy scipy opencv-python-headless soundfile pyloudnorm faster-whisper
```

- `pillow` + `numpy` — thumbnails (`tools/make_thumbnail.py`), sheets, study tools
- `scipy`, `opencv-python-headless` — motion/QA study tools (`tools/study/`)
- `soundfile` + `pyloudnorm` — audio measuring/mixing helpers
- `faster-whisper` — **optional but recommended**: `tools/timing.py` uses it for
  word-level timestamps; without it, timing falls back to ffmpeg
  `silencedetect` + script alignment (less accurate, hand-check phrases.json)
- Or skip the global install and use uv per command, e.g.
  `uv run --with pillow --with numpy python3 tools/make_thumbnail.py ...`

## 3. Node packages (rendering)

```bash
cd tools
npm install playwright
npx playwright install chromium   # skip on Windows if Edge is installed
```

(`tools/package.json` intentionally has no deps — playwright is installed on purpose.)

## 4. Voice — no API key needed (web UI copy-paste)

The AI does **not** need an ElevenLabs API key. Instead:

1. The AI writes a narration copy file — `narration-for-elevenlabs.md`
   (voice/settings header + tone-tagged spoken script) — and hands it to the user.
2. The **user** pastes that script into the ElevenLabs **web UI**
   (elevenlabs.io) with their own account/voice/settings, generates the take
   there, and downloads the MP3.
3. The user drops the MP3 in as `voice.mp3`; word timing comes from
   `tools/timing.py` (faster-whisper, or the ffmpeg fallback) — or supply a
   ready-made `voice-timing.json` and skip timing entirely (see `SKILL.md`).

`tools/tts.py` (ElevenLabs API) still exists in the skill as an **optional**
shortcut for people who already have their own API key/credits — it is not
required by this workflow, and the AI never asks for or handles the user's key.

## 5. Bundled (nothing to install)

- Lilita One font: `tools/fonts/LilitaOne.ttf` (captions + thumbnails)
- three.js: vendored in `engine/web/lib/`
- Character rigs + reference sheets: `characters/`, `reference/`
  (indexed in `CHARACTER-REFERENCES.md` — read it before designing any cast)
- Horror setup: `HORROR-SETUP.md`, monster rigs/catalog/samples
  (`assets/monsters/`), PH map (`assets/maps/`), horror music bed
  (`assets/audio/ominous_horror_story_ambient.mp3`), research vault
  (`Horror-Content/`)
- Tool checker + zip builder: `tools/check_tools.py`, `tools/make_skill_zip.py`

## 6. Verify it works (2-minute smoke test)

```bash
ffmpeg -filters 2>/dev/null | grep -w ass      # libass present for caption burn-in
blender --version                              # Blender 5.3.1 (or legacy 4.1.1)
python3 -c "import PIL, numpy, cv2, soundfile; print('py deps ok')"
# thumbnail smoke test (no Blender/GPU needed):
uv run --with pillow --with numpy python3 tools/make_thumbnail.py \
  --base reference/ricks-study/coaster_5s.jpg --out /tmp/Cover.jpg \
  --headline "CAN YOU SURVIVE|THE BLACK LADY?" --sub "One night. Three rules."
```

Then follow the quick start in `README.md` + `WORKFLOW.md` (script → voice →
timing → captions → cast sheet → storyboard approval → final render → motion QA → cover).

## Notes

- **Windows GPU render:** `tools/render_pc.mjs` prefers Edge with ANGLE/D3D11
  (`--use-angle=d3d11`); on macOS/Linux it falls back to Chromium (WebGL may be
  software-rendered and slow — a discrete GPU helps a lot).
- **Secrets:** the default web-UI flow needs no API key at all. If you use the
  optional `tools/tts.py`, keep your key in a local `.env` (git-ignored) and never commit it.
- **Study material** in `reference/` is for style study only; the referenced
  videos belong to their creators. Skill code is MIT (see `LICENSE`).
