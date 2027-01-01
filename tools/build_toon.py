"""Bundle the character code into web/toon.js for a project.

Usage: python3 tools/build_toon.py projects/<name>   (expects projects/<name>/web/ and optional projects/<name>/<name>_cast.js)

toon.js = engine/web/toonbase.js + characters/rick.js + characters/rick_ext.js + characters/josh_brand.js + the project's cast file
(cut before `export const CAST`, which is only for the design sheet).
Josh (JOSH_BRAND / drawJosh / narratorStateAt) is bundled AUTOMATICALLY for narration & opening "Hi, I'm Josh." ONLY.
Re-run after ANY edit to rick.js / rick_ext.js / josh_brand.js / the cast file, or the render uses stale characters.
"""
import sys, os, glob

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
proj = os.path.abspath(sys.argv[1])
parts = [open(os.path.join(root, "engine/web/toonbase.js")).read(),
         open(os.path.join(root, "characters/rick.js")).read(),
         open(os.path.join(root, "characters/rick_ext.js")).read()]
walk_path = os.path.join(root, "characters/walk_cast.js")
if os.path.exists(walk_path):
    parts.append(open(walk_path).read())  # WALK_CAST: 40 walk_layers professions as rick outfit specs
josh_path = os.path.join(root, "characters/josh_brand.js")
if os.path.exists(josh_path):
    parts.append(open(josh_path).read())
for cast in glob.glob(os.path.join(proj, "*_cast.js")):
    c = open(cast).read(); parts.append(c[: c.index("export const CAST")] if "export const CAST" in c else c)
open(os.path.join(proj, "web/toon.js"), "w").write("\n".join(parts))
print("wrote", os.path.join(proj, "web/toon.js"))
