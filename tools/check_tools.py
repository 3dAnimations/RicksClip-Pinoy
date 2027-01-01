#!/usr/bin/env python3
"""ricks-clip preflight: check required tools WITHOUT installing anything.

Run this FIRST in a new session (see SKILL.md "PREFLIGHT"):
    python3 tools/check_tools.py            # check only, installs nothing
    python3 tools/check_tools.py --json     # machine-readable

If a required tool is MISSING, the AI must ASK the user before installing:
    "Recommended to install: <tool> — install now? (yes/no)"
Only after a yes may the AI run:
    python3 tools/check_tools.py --install-deps
which installs ONLY the safe user-level deps (pip packages + the Node
`playwright` package under tools/). System tools (Node, Blender, ffmpeg,
browser) are never installed by this script — it prints the exact command
or official source from INSTALL.md for the user to approve/run.

Exit code: 0 = all required OK, 1 = something required is missing.
Stdlib only, so it runs before any dependency is installed.
"""
import argparse
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # skill root (tools/ is under it)
TOOLS = ROOT / "tools"

PY_DEPS = ["pillow", "numpy", "scipy", "opencv-python-headless",
           "soundfile", "pyloudnorm"]
PY_SPEC = {  # pip name -> import name to probe
    "pillow": "PIL", "numpy": "numpy", "scipy": "scipy",
    "opencv-python-headless": "cv2", "soundfile": "soundfile",
    "pyloudnorm": "pyloudnorm", "faster-whisper": "faster_whisper",
}
OPTIONAL_PY = {"faster-whisper": "faster_whisper"}


def run(cmd, **kw):
    try:
        return subprocess.run(cmd, capture_output=True, text=True,
                              timeout=30, **kw)
    except Exception:
        return None


def first_line(text):
    return (text or "").strip().splitlines()[0] if (text or "").strip() else ""


def check(name, ok, detail="", hint="", required=True):
    return {"name": name, "status": "OK" if ok else
            ("MISSING" if required else "OPTIONAL-MISSING"),
            "required": required, "detail": detail, "hint": hint}


def find_blender():
    cands = []
    env = os.environ.get("BLENDER")
    if env:
        cands.append(Path(env))
    w = shutil.which("blender")
    if w:
        cands.append(Path(w))
    for base, pat in (("~/opt", "blender-*/blender"),
                      ("~/.local", "blender*/blender"),
                      ("/opt", "blender*/blender"),
                      ("/usr/local", "blender*/blender"),
                      ("C:/Program Files/Blender Foundation",
                       "Blender */blender.exe")):
        cands += sorted(Path(base).expanduser().glob(pat))
    found = [c for c in dict.fromkeys(cands) if c.is_file()]
    if not found:
        return None

    def _ver(c):
        m = re.search(r"blender-(\d+)\.(\d+)", str(c), re.I)
        return (int(m.group(1)), int(m.group(2))) if m else (0, 0)

    return max(found, key=_ver)  # prefer the newest Blender in ~/opt


def find_browser():
    names = ["msedge", "microsoft-edge", "google-chrome", "chromium",
             "chromium-browser", "brave-browser", "brave"]
    for n in names:
        w = shutil.which(n)
        if w:
            return w
    if os.environ.get("CHROME"):
        return os.environ["CHROME"]
    pw = Path.home() / ".cache" / "ms-playwright"
    if pw.is_dir() and any(p.is_dir() and p.name.startswith("chromium")
                           for p in pw.iterdir()):
        return "playwright chromium (~/.cache/ms-playwright)"
    # Windows Edge default location
    edge = Path(os.environ.get("ProgramFiles(x86)", "")) / \
        "Microsoft" / "Edge" / "Application" / "msedge.exe"
    if edge.is_file():
        return str(edge)
    return None


def collect():
    out = []
    v = sys.version_info
    out.append(check(
        "python", v >= (3, 10),
        f"Python {v.major}.{v.minor}.{v.micro} ({sys.executable})",
        "Install Python 3.10+ from python.org"
        " (Linux: apt install python3, macOS: brew install python)"))
    for tool, minmaj, hint in [
            ("node", 18, "Install Node.js 18+ from nodejs.org"),
            ("npm", 0, "Comes with Node.js — reinstall Node from nodejs.org")]:
        w = shutil.which(tool)
        det = ""
        ok = bool(w)
        if w:
            r = run([w, "--version"])
            det = f"{first_line(r.stdout if r else '')} ({w})"
            if tool == "node":
                m = re.search(r"v?(\d+)", det)
                ok = bool(m and int(m.group(1)) >= minmaj)
        out.append(check(tool, ok, det, hint))
    ff = shutil.which("ffmpeg")
    det, ok = "", False
    if ff:
        r = run([ff, "-hide_banner", "-filters"])
        filt = r.stdout if r else ""
        ok = " ass " in f" {filt} "
        det = f"{ff} (libass filter: {'yes' if ok else 'NO — rebuild with libass'})"
    out.append(check("ffmpeg (+libass)", ok, det,
                     "Install ffmpeg WITH libass: ffmpeg.org / apt install ffmpeg"
                     " / brew install ffmpeg — verify: ffmpeg -filters | grep -w ass"))
    bl = find_blender()
    det, ok = "", False
    if bl:
        env = dict(os.environ)
        # portable builds (e.g. ~/opt) need their extracted X libs, as in
        # the AiContent tools/blender.sh launcher
        for libdir in (bl.parent.parent / "blender-deps" / "usr" / "lib"
                       / "x86_64-linux-gnu", bl.parent / "lib"):
            if libdir.is_dir():
                env["LD_LIBRARY_PATH"] = str(libdir) + os.pathsep + \
                    env.get("LD_LIBRARY_PATH", "")
        r = run([str(bl), "--version"], env=env)
        det = first_line((r.stdout if r else "") + (r.stderr if r else ""))
        m = re.search(r"Blender (\d+)\.", det)
        ok = bool(m and int(m.group(1)) >= 4)
        det = f"{det} ({bl})"
    out.append(check("blender 5.3.1 (or legacy 4.1.1)", ok, det,
                     "Install Blender 5.3.1 from blender.org"
                     " (portable build in ~/opt accepted; legacy 4.1.1"
                     " also works — render scripts are dual-version)"))
    br = find_browser()
    out.append(check("chromium/edge browser", bool(br), br or "",
                     "Windows: Microsoft Edge (auto). Else install Chromium/Brave"
                     " or run: npx playwright install chromium"))
    pw_pkg = TOOLS / "node_modules" / "playwright"
    out.append(check("node playwright pkg (tools/)", pw_pkg.is_dir(),
                     str(pw_pkg) if pw_pkg.is_dir() else "",
                     "Run: python3 tools/check_tools.py --install-deps"
                     " (npm install playwright inside tools/)"))
    for pip_name in PY_DEPS:
        imp = PY_SPEC[pip_name]
        found = importlib.util.find_spec(imp) is not None
        out.append(check(f"python pkg: {pip_name}", found,
                         imp if found else "",
                         "Run: python3 tools/check_tools.py --install-deps"
                         "  (or use uv run --with ... per command)"))
    for pip_name, imp in OPTIONAL_PY.items():
        found = importlib.util.find_spec(imp) is not None
        out.append(check(f"python pkg (optional): {pip_name}", found,
                         imp if found else "",
                         "Optional — timing.py falls back to ffmpeg."
                         " Install only if wanted: pip install faster-whisper",
                         required=False))
    uv = shutil.which("uv")
    out.append(check("uv (optional)", bool(uv), uv or "",
                     "Optional — astral.sh/uv; lets a command use"
                     " `uv run --with pillow --with numpy ...` with no install",
                     required=False))
    bundled = [
        "tools/fonts/LilitaOne.ttf", "engine/web/lib/three.module.js",
        "characters/rick.js", "characters/josh_brand.js",
        "characters/refs/josh-approved-option-a-ref.png",
        "characters/sheets/faces_vs_ricks.jpg",
        "reference/ricks-study/chars.jpg",
        "assets/maps/ph_map.js", "assets/monsters/catalog.json",
        "assets/audio/ominous_horror_story_ambient.mp3",
        "docs/legacy-pinoy-urban-legends.md",
        "CHARACTER-REFERENCES.md", "HORROR-SETUP.md",
    ]
    for rel in bundled:
        p = ROOT / rel
        out.append(check(f"bundled: {rel}", p.is_file(),
                         str(p) if p.is_file() else "",
                         "Zip/package is incomplete — re-extract the full "
                         "ricks-clip skill zip"))
    return out


def install_deps(with_whisper=False):
    """Explicit-consent installs only: pip deps + npm playwright pkg.
    Never installs system tools (Node/Blender/ffmpeg/browser) or uses sudo."""
    pkgs = list(PY_DEPS) + (["faster-whisper"] if with_whisper else [])
    missing = [p for p in pkgs
               if importlib.util.find_spec(PY_SPEC.get(p, p)) is None]
    if missing:
        cmd = [sys.executable, "-m", "pip", "install", *missing]
        print("Installing Python deps:", " ".join(cmd))
        subprocess.run(cmd, check=False)
    else:
        print("Python deps already present — skipping pip install.")
    if not (TOOLS / "node_modules" / "playwright").is_dir():
        npm = shutil.which("npm")
        if npm:
            print("Installing Node playwright package in tools/ ...")
            subprocess.run([npm, "install", "playwright"], cwd=TOOLS,
                           check=False)
        else:
            print("npm not found — install Node.js first, then re-run this.")
    else:
        print("Node playwright package already present — skipping.")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--json", action="store_true", help="print JSON")
    ap.add_argument("--install-deps", action="store_true",
                    help="install missing pip deps + playwright pkg"
                         " (ONLY after the user said yes)")
    ap.add_argument("--install-whisper", action="store_true",
                    help="with --install-deps, also install faster-whisper")
    args = ap.parse_args()
    if args.install_deps:
        install_deps(with_whisper=args.install_whisper)
    results = collect()
    missing = [r for r in results if r["status"] == "MISSING"]
    if args.json:
        print(json.dumps({"skill_root": str(ROOT), "checks": results,
                          "missing_required": [r["name"] for r in missing]},
                         indent=2))
    else:
        for r in results:
            line = f"[{r['status']}] {r['name']}"
            if r["detail"]:
                line += f" — {r['detail']}"
            print(line)
            if r["status"] != "OK" and r["hint"]:
                print(f"    -> {r['hint']}")
        print(f"\nSummary: {sum(r['status']=='OK' for r in results)} OK, "
              f"{len(missing)} required missing, "
              f"{sum(r['status']=='OPTIONAL-MISSING' for r in results)} optional missing.")
        if missing:
            print("ASK the user before installing anything, per SKILL.md"
                  " PREFLIGHT: 'Recommended to install: <tool> — install now?"
                  " (yes/no)'")
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())
