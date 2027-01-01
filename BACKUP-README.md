# RicksClip-Pinoy — skill backup

This repository is a backup/mirror of the **ricks-clip skill folder only**
(from the AiContent project, `studio/ricks-clip/`, snapshotted 2027-01-01).
The repo root *is* the skill root: start with `SKILL.md`, then `RULEBOOK.md`.

Included: full skill docs (incl. horror legacy text), `tools/` (including
the `check_tools.py` preflight and `make_skill_zip.py`), `characters/` with
refs/sheets (see `CHARACTER-REFERENCES.md`), `reference/` study frames,
`assets/` (monster rigs/catalog/samples, PH maps, props, horror music bed),
`Horror-Content/` research vault, Blender set builders, engine/kit/templates,
and project **source** files.

Excluded (see `.gitignore`): finished render outputs (`renders/`, `review/`,
`frames/`, *.mp4/*.wav media), `node_modules/`, caches, and any `.env`/secrets.
Monster sample stalk clips under `assets/monsters/samples/` are kept as reference.

To restore: clone this repo and use the folder as the `ricks-clip` skill
(e.g. copy it to `Skill/ricks-clip/` in AiContent). Run
`python3 tools/check_tools.py` first — it checks required tools and installs
nothing; the skill asks before installing anything missing.
