"""Preview audio for Malusog-na-Relasyon: Totoong Tayo (Music/) trimmed+faded under Python-SFX cues.
Voice is NOT in this mix yet (one-take ElevenLabs gate comes after preview approval) — music sits a bit
higher than the final -20 dB-under-voice bed so the preview is listenable on its own.
Run (numpy/scipy via uv, no system venv needed):
  uv run --with numpy --with scipy python3 tools/make_preview_audio.py
Writes renders/preview-mix.wav (48kHz stereo, 104.6s) + renders/sfx-cues.json.
SFX are synthesized with the studio Hydra kit (studio/audio/hydra_sfx.py via sfx.LIB, seed-varied).
"""
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, "/home/woopsy/project/AiContent/studio/audio")
import hydra_sfx  # noqa: F401  (registers effects into sfx.LIB)
import sfx

SR = 48000
DUR = 104.6
# (time_s, effect_name, gain_db_under_music_peak, seed) — hits locked to narration beats/camera moves
CUES = [
    (0.4, "ding", -6, 3),          # phone lights up (hook)
    (1.2, "whoosh", -10, 5),       # pull-back reveal
    (2.6, "pop", -8, 7),
    (4.2, "whoosh", -10, 9),
    (6.3, "ding", -14, 11),
    (8.4, "whoosh", -10, 13),
    (10.4, "ding", -6, 15),        # toxic phone macro
    (12.5, "whoosh", -10, 17),
    (15.8, "pop", -8, 19),         # Rico warm
    (17.5, "thud", -8, 21),        # Rico cold
    (19.4, "pop", -8, 23),
    (21.0, "thud", -8, 25),
    (23.8, "bell", -14, 27),
    (26.0, "ding", -12, 29),       # clock wait beat
    (28.5, "whoosh", -10, 31),     # fly to brain set
    (30.6, "sparkle", -8, 33),     # brain macro
    (32.7, "coin", -8, 35),        # token machine
    (35.0, "pop", -10, 37),
    (37.5, "coin", -9, 39),
    (40.0, "riser", -12, 41),
    (41.5, "pop", -14, 43),
    (43.5, "coin", -8, 45),
    (46.0, "sparkle", -10, 47),
    (48.5, "coin", -9, 49),
    (51.0, "whoosh", -10, 51),
    (53.5, "sizzle", -10, 53),     # kusina stove
    (55.6, "sizzle", -12, 55),
    (57.7, "ding", -10, 57),       # Ana laugh
    (60.0, "whoosh", -10, 59),     # fly to movie set
    (62.1, "pop", -12, 61),
    (64.2, "pop", -10, 63),      # Pinsan reaction
    (66.2, "whoosh", -10, 65),     # fly to street
    (68.3, "scurry", -14, 67),      # walking
    (70.0, "whoosh", -12, 69),     # tricycle pass
    (71.5, "whoosh", -10, 71),     # fly to baywalk
    (73.6, "sparkle", -10, 73),
    (77.8, "ding", -10, 75),
    (82.0, "riser", -12, 77),
    (84.1, "pop", -12, 79),
    (86.2, "sparkle", -8, 81),     # Ana beam beat
    (88.8, "ding", -10, 83),
    (91.0, "whoosh", -12, 85),
    (95.4, "sparkle", -10, 87),
    (99.7, "ding", -12, 89),
    (102.5, "sparkle", -12, 91),
]
N = int(DUR * SR)
mix = np.zeros((N, 2), dtype=np.float64)

# --- music bed: Totoong Tayo, trimmed (skip 2.44s silent lead-in found in earlier projects), faded ---
mp3 = "/home/woopsy/project/AiContent/Music/Totoong tayo.mp3"
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "2.44", "-i", mp3, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
mus = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
if len(mus) < N:  # loop if short (227s track > 104.6s, so normally not needed)
    mus = np.tile(mus, int(np.ceil(N / len(mus))))
mus = mus[:N].copy()
mus *= 10 ** (-14 / 20)  # preview level (no voice yet; final bed will sit ~20 dB under voice)
fade_in = int(1.5 * SR); fade_out = int(3.0 * SR)
mus[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
mus[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
mix += mus

# --- SFX cues (Hydra kit, deterministic seeds; varied pitch per repeat via seed) ---
used = []
for (t, name, gdb, seed) in CUES:
    ent = sfx.LIB.get(name)
    if ent is None:
        print(f"WARN unknown sfx {name}, skipped"); continue
    fn = ent["fn"]
    try:
        x = fn(dur=ent.get("dur", 1.0), seed=seed, pitch=1.0 + (seed % 5 - 2) * 0.03)
    except TypeError:
        x = fn(seed=seed)
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    peak = np.abs(x).max() + 1e-12
    x *= (10 ** (gdb / 20)) / peak * 0.5
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0:
        pan = ((seed % 3) - 1) * 0.25
        mix[i:i + n, 0] += x[:n, 0] * (1 - max(0.0, pan))
        mix[i:i + n, 1] += x[:n, 1] * (1 + min(0.0, pan))
        used.append({"t": t, "name": name, "gainDb": gdb, "seed": seed})

# gentle master: soft-clip, peak -2 dBFS
mix = np.tanh(mix * 1.1) / 1.1
mix *= (10 ** (-2 / 20)) / (np.abs(mix).max() + 1e-12)
out = os.path.join(ROOT, "renders", "preview-mix.wav")
os.makedirs(os.path.dirname(out), exist_ok=True)
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
json.dump({"duration": DUR, "music": "Music/Totoong tayo.mp3 (skip 2.44s lead-in, -14dB, fades)", "cues": used},
          open(os.path.join(ROOT, "renders", "sfx-cues.json"), "w"), indent=1)
print(f"wrote {out} ({len(used)} SFX cues)")
