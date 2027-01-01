#!/usr/bin/env python3
"""Build the distributable ricks-clip skill zip (complete skill, no renders).

    python3 tools/make_skill_zip.py [--out PATH]

Default output: <parent of skill root>/ricks-clip-skill.zip containing one
top-level folder `ricks-clip/`. Includes ALL skill material: SKILL/RULEBOOK/
docs (incl. legacy horror text), tools, engine + vendored three.js, blender
set builders, characters + refs/sheets, reference study frames, assets
(monsters/maps/props/audio), Horror-Content research vault, templates, kit,
and project SOURCE (scripts, story/cast code, web/) — but excludes finished
render outputs so the zip stays usable: any `renders/`, `review/`, `frames/`
folder, node_modules, __pycache__, and *.mp4/*.mov/*.wav media (exceptions:
the horror music bed and monster sample stalk clips under assets/).
Stdlib only.
"""
import argparse
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # skill root
SKIP_DIRS = {"node_modules", "__pycache__", ".git", "renders", "review",
             "frames"}
SKIP_EXT = {".mp4", ".mov", ".wav"}
ALLOW = {Path("assets/audio/ominous_horror_story_ambient.mp3")}


def keep(rel: Path) -> bool:
    if any(part in SKIP_DIRS for part in rel.parts):
        return False
    if rel.suffix == ".pyc" or rel.name == ".DS_Store":
        return False
    if rel.suffix in SKIP_EXT:
        if rel in ALLOW:
            return True
        # monster motion sample clips are reference material, keep them
        if rel.parts[:3] == ("assets", "monsters", "samples"):
            return True
        return False
    return True


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", default=None,
                    help="output zip path (default: ../ricks-clip-skill.zip"
                         " next to the skill root)")
    args = ap.parse_args()
    out = Path(args.out).resolve() if args.out else \
        ROOT.parent / "ricks-clip-skill.zip"
    files = [p for p in sorted(ROOT.rglob("*"))
             if p.is_file() and p.resolve() != out
             and keep(p.relative_to(ROOT))]
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for p in files:
            z.write(p, f"ricks-clip/{p.relative_to(ROOT).as_posix()}")
        names = set(z.namelist())
    size_mb = out.stat().st_size / 1e6
    print(f"Wrote {out} — {len(files)} files, {size_mb:.1f} MB")
    for probe in ("ricks-clip/SKILL.md", "ricks-clip/tools/check_tools.py",
                  "ricks-clip/CHARACTER-REFERENCES.md",
                  "ricks-clip/HORROR-SETUP.md",
                  "ricks-clip/assets/monsters/catalog.json",
                  "ricks-clip/assets/maps/ph_map.js",
                  "ricks-clip/assets/audio/ominous_horror_story_ambient.mp3",
                  "ricks-clip/characters/refs/josh-approved-option-a-ref.png",
                  "ricks-clip/Horror-Content/README.md"):
        print(f"  {'OK ' if probe in names else 'MISSING'} {probe}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
