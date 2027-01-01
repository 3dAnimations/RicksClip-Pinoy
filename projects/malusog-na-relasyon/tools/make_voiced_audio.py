"""Voiced preview mix: Kuya Pedro voice stem + ducked Totoong Tayo bed + retimed Python-SFX cues.
Run: uv run --with numpy --with scipy python3 tools/make_voiced_audio.py
Inputs: renders/voice-stem.wav, renders/sfx-cues.json (estimated-story times), data/anchors.json (est->real).
Output: renders/voiced-mix.wav (pre-loudnorm; shell step applies loudnorm I=-14 TP=-2).
Music ducking (numpy sidechain approx): bed RMS set 20 dB under voice RMS, extra -6 dB while voice is active.
"""
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, "/home/woopsy/project/AiContent/studio/audio")
import hydra_sfx  # noqa: F401
import sfx

SR = 48000
anchors = [tuple(a) for a in json.load(open(os.path.join(ROOT, "data", "anchors.json")))]
def map_t(te):
    for i in range(1, len(anchors)):
        e0, r0 = anchors[i - 1]; e1, r1 = anchors[i]
        if te <= e1: return r0 + (te - e0) * (r1 - r0) / (e1 - e0)
    return anchors[-1][1]

sr_v, voice = wavfile.read(os.path.join(ROOT, "renders", "voice-stem.wav"))
assert sr_v == SR
voice = voice.astype(np.float64) / 32768.0
if voice.ndim == 1: voice = np.stack([voice, voice], 1)
N = len(voice)
mix = voice.copy()

# music bed ducked under voice
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "2.44", "-i", "/home/woopsy/project/AiContent/Music/Totoong tayo.mp3",
                      "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
mus = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
if len(mus) < N: mus = np.tile(mus, int(np.ceil(N / len(mus))))
mus = mus[:N].copy()
vrms = np.sqrt(np.mean(voice ** 2) + 1e-12); mrms = np.sqrt(np.mean(mus ** 2) + 1e-12)
mus *= (vrms * 10 ** (-20 / 20)) / mrms
env = np.abs(voice.mean(1))
env = signal.lfilter([1 - 0.9995], [1, -0.9995], env); env /= (env.max() + 1e-12)
duck = 1 - 0.5 * np.clip(env * 3, 0, 1)  # extra up to -6 dB while he speaks
mus *= duck[:, None]
fi, fo = int(1.5 * SR), int(3.0 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]; mus[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix += mus

# SFX cues retimed est->real
cues = json.load(open(os.path.join(ROOT, "renders", "sfx-cues.json")))["cues"]
for c in cues:
    ent = sfx.LIB.get(c["name"])
    if ent is None: continue
    try: x = ent["fn"](dur=ent.get("dur", 1.0), seed=c["seed"], pitch=1.0 + (c["seed"] % 5 - 2) * 0.03)
    except TypeError: x = ent["fn"](seed=c["seed"])
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    x *= (10 ** (c["gainDb"] / 20)) / (np.abs(x).max() + 1e-12) * 0.5
    i = int(map_t(c["t"]) * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0:
        pan = ((c["seed"] % 3) - 1) * 0.25
        mix[i:i + n, 0] += x[:n, 0] * (1 - max(0.0, pan))
        mix[i:i + n, 1] += x[:n, 1] * (1 + min(0.0, pan))

mix = np.tanh(mix * 1.1) / 1.1
mix *= (10 ** (-2 / 20)) / (np.abs(mix).max() + 1e-12)
out = os.path.join(ROOT, "renders", "voiced-mix.wav")
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print(f"wrote {out} ({N / SR:.2f}s, {len(cues)} cues retimed, music ~20dB under voice + ducking)")
