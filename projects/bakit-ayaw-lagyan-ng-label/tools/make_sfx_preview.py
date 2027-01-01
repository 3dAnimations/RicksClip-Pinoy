"""Build SFX-only preview audio (NO music picked yet, NO voice MP3 yet)
for the V2 "Neon Midnight Manila" motion & transition preview of
"Bakit Ayaw Nating Lagyan Ng Label?" (70.90s estimated timeline).
Respects standing rule: never pick a background music track for Josh unasked.
"""
import json, os, sys
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, "/home/woopsy/project/AiContent/studio/audio")
import hydra_sfx  # noqa: F401
import sfx

SR = 48000
DUR = 70.90
N = int(round(DUR * SR))

CUES = [
    {"t": 0.08,  "name": "bell",      "gainDb": -14, "seed": 1,  "dur": 1.2},  # Josh intro wave
    {"t": 1.80,  "name": "shimmer",   "gainDb": -15, "seed": 2,  "dur": 0.9},  # OKAY TAYO EH sticker
    {"t": 7.70,  "name": "blip",      "gainDb": -14, "seed": 3,  "dur": 0.24}, # ANO NA TAYO? sticker
    {"t": 10.45, "name": "swish",     "gainDb": -14, "seed": 4,  "dur": 0.45}, # diagonal wipe -> S2 overpass split
    {"t": 10.75, "name": "heartbeat", "gainDb": -16, "seed": 5,  "dur": 1.5},  # pulsing heart divider
    {"t": 14.45, "name": "swish",     "gainDb": -14, "seed": 6,  "dur": 0.45}, # diagonal wipe -> S3 7-TWENTY rain
    {"t": 15.70, "name": "pop",       "gainDb": -13, "seed": 7,  "dur": 0.22}, # sent "Ano na tayo?"
    {"t": 17.40, "name": "phonebuzz", "gainDb": -13, "seed": 8,  "dur": 0.55}, # SEEN 11:42 PM
    {"t": 18.20, "name": "typing",    "gainDb": -16, "seed": 9,  "dur": 1.5},  # typing dots
    {"t": 20.00, "name": "typing",    "gainDb": -15, "seed": 10, "dur": 1.7},  # draft "gusto ko ng klaro..."
    {"t": 21.90, "name": "reverse",   "gainDb": -15, "seed": 11, "dur": 0.55}, # deleted draft
    {"t": 23.45, "name": "swish",     "gainDb": -14, "seed": 12, "dur": 0.45}, # diagonal wipe -> S4 ihawan alley
    {"t": 23.75, "name": "lownote",   "gainDb": -15, "seed": 13, "dur": 2.1},  # shareable line
    {"t": 26.75, "name": "sizzle",    "gainDb": -22, "seed": 14, "dur": 1.8},  # subtle ihawan sizzle bed
    {"t": 28.45, "name": "swish",     "gainDb": -14, "seed": 15, "dur": 0.45}, # diagonal wipe -> S5 jeepney stop
    {"t": 28.80, "name": "rainroof",  "gainDb": -24, "seed": 16, "dur": 8.0},  # rain ambiance
    {"t": 33.05, "name": "sigh",      "gainDb": -17, "seed": 17, "dur": 0.85}, # silence
    {"t": 37.45, "name": "swish",     "gainDb": -14, "seed": 18, "dur": 0.45}, # diagonal wipe -> S6 baywalk dawn
    {"t": 37.85, "name": "morning",   "gainDb": -23, "seed": 19, "dur": 6.5},  # dawn air
    {"t": 46.45, "name": "swish",     "gainDb": -15, "seed": 20, "dur": 0.45}, # S7 close-in
    {"t": 55.05, "name": "sparkle",   "gainDb": -14, "seed": 21, "dur": 1.0},  # reframe smile
    {"t": 61.15, "name": "swish",     "gainDb": -14, "seed": 22, "dur": 0.45}, # S8 Josh outro
    {"t": 61.55, "name": "bell",      "gainDb": -15, "seed": 23, "dur": 1.2},  # comment Q sticker
    {"t": 70.20, "name": "sparkle",   "gainDb": -13, "seed": 24, "dur": 0.70}, # Follow ka. thumb/wink
]

mix = np.zeros((N, 2), dtype=np.float64)
used = 0
for c in CUES:
    ent = sfx.LIB.get(c["name"])
    if ent is None:
        print(f"SKIP missing sfx: {c['name']}")
        continue
    try:
        x = ent["fn"](dur=c.get("dur", ent.get("dur", 1.0)), seed=c["seed"], pitch=1.0 + (c["seed"] % 5 - 2) * 0.025)
    except TypeError:
        try:
            x = ent["fn"](seed=c["seed"])
        except TypeError:
            x = ent["fn"]()
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = x / (np.abs(x).max() + 1e-12) * (10 ** (c["gainDb"] / 20))
    i0 = int(c["t"] * SR)
    n = min(len(x), N - i0)
    if n > 0 and i0 >= 0:
        pan = ((c["seed"] % 3) - 1) * 0.22
        mix[i0:i0 + n, 0] += x[:n, 0] * (1.0 - max(0.0, pan))
        mix[i0:i0 + n, 1] += x[:n, 1] * (1.0 + min(0.0, pan))
        used += 1

peak = np.abs(mix).max() + 1e-12
if peak > 0.85:
    mix *= 0.85 / peak

os.makedirs(os.path.join(ROOT, "renders"), exist_ok=True)
json.dump({"cues": CUES}, open(os.path.join(ROOT, "renders", "sfx-preview-cues.json"), "w"), indent=1)
out = os.path.join(ROOT, "renders", "sfx-preview.wav")
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print(f"wrote {out} ({DUR:.2f}s, {used}/{len(CUES)} SFX cues active, peak={np.abs(mix).max():.3f})")
