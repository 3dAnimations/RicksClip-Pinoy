"""Build voiced mix for "Paano Kung Ikaw Pala Ang Emotionally Unavailable?":
- Real Kuya Pedro Penduko v4 take (66.51s) -> 66.53s @ 48kHz stereo
- Music: Music/Totoong tayo.mp3 (skips 2.44s silent lead-in, ducked under voice, fades)
- Hydra Python SFX cues synced to exact storyboard beats (phone, typing, delete, badges, transitions)
Output: renders/voiced-mix-raw.wav (loudnormed in shell to renders/voiced-mix.wav)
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
DUR = 66.53
N = int(round(DUR * SR))

VOICE_MP3 = "/home/woopsy/project/AiContent/Narration/ikaw-ang-emotionally-unavailable/ElevenLabs_2026-12-24_KuyaPedro-original.mp3"
MUSIC_MP3 = "/home/woopsy/project/AiContent/Music/Totoong tayo.mp3"

def decode(path, af=None, dur=None, ss=None):
    cmd = ["ffmpeg", "-v", "error"]
    if ss is not None:
        cmd += ["-ss", str(ss)]
    cmd += ["-i", path]
    if af:
        cmd += ["-af", af]
    if dur:
        cmd += ["-t", str(dur)]
    cmd += ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

# 1. Warm compressed voice stem (no speed/pitch change)
v_af = "highpass=f=75,acompressor=threshold=-20dB:ratio=2.4:attack=12:release=140:makeup=2dB"
v_raw = decode(VOICE_MP3, af=v_af)
voice = np.zeros((N, 2), dtype=np.float64)
vn = min(len(v_raw), N)
voice[:vn] = v_raw[:vn]

v_mono = voice.mean(1)
active = np.abs(v_mono) > 0.015
vrms = np.sqrt(np.mean(v_mono[active] ** 2) + 1e-12)

# 2. Totoong Tayo bed: skip 2.44s silent lead-in, duck smoothly under voice
m_af = "highpass=f=50,lowpass=f=8500"
mus = decode(MUSIC_MP3, af=m_af, dur=DUR + 1.0, ss=2.44)
if len(mus) < N:
    mus = np.tile(mus, (int(np.ceil(N / len(mus))), 1))
mus = mus[:N].copy()
mrms = np.sqrt(np.mean(mus ** 2) + 1e-12)
mus *= (vrms * 10 ** (-19.5 / 20)) / mrms

env = signal.lfilter([1 - 0.9996], [1, -0.9996], np.abs(v_mono))
env = np.clip(env / (np.percentile(env[active], 92) + 1e-12), 0, 1)
duck = 1.0 - 0.52 * env  # extra ~ -6.4 dB while speaking
mus *= duck[:, None]

fi, fo = int(0.8 * SR), int(2.2 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]
mus[-fo:] *= np.linspace(1, 0, fo)[:, None]

# 3. Story-matched Hydra Python SFX cues (exact real narration beats!)
CUES = [
    {"t": 0.06,  "name": "bell",      "gainDb": -21, "seed": 1,  "dur": 1.2},   # Josh intro wave
    {"t": 5.78,  "name": "blip",      "gainDb": -22, "seed": 2,  "dur": 0.22},  # "ikaw ang unang lumalayo"
    {"t": 7.86,  "name": "shimmer",   "gainDb": -21, "seed": 3,  "dur": 1.0},   # title question hook
    {"t": 11.10, "name": "swish",     "gainDb": -22, "seed": 4,  "dur": 0.45},  # S2 Krista desk transition
    {"t": 12.22, "name": "pop",       "gainDb": -19, "seed": 5,  "dur": 0.22},  # Krista chat bubble pop-in
    {"t": 14.68, "name": "phonebuzz", "gainDb": -20, "seed": 6,  "dur": 0.55},  # S3 Paolo sees "Seen 10:42"
    {"t": 15.72, "name": "typing",    "gainDb": -22, "seed": 7,  "dur": 0.95},  # Paolo typing "Miss na rin..."
    {"t": 16.82, "name": "reverse",   "gainDb": -22, "seed": 8,  "dur": 0.65},  # backspacing/deleting draft
    {"t": 19.32, "name": "pop",       "gainDb": -19, "seed": 9,  "dur": 0.20},  # "Busy lang." sent!
    {"t": 20.40, "name": "swish",     "gainDb": -22, "seed": 10, "dur": 0.45},  # S4 Paolo desk transition
    {"t": 26.65, "name": "lownote",   "gainDb": -20, "seed": 11, "dur": 2.2},   # shareable line weight
    {"t": 31.90, "name": "swish",     "gainDb": -21, "seed": 12, "dur": 0.45},  # S5 sunset daan transition
    {"t": 34.80, "name": "ding",      "gainDb": -21, "seed": 13, "dur": 0.50},  # Badge 1: Biglang nagjo-joke
    {"t": 37.90, "name": "ding",      "gainDb": -21, "seed": 14, "dur": 0.50},  # Badge 2: Biglang tahimik
    {"t": 41.50, "name": "ding",      "gainDb": -20, "seed": 15, "dur": 0.55},  # Badge 3: Lalong mawawala
    {"t": 45.00, "name": "swish",     "gainDb": -22, "seed": 16, "dur": 0.45},  # S6 park payoff transition
    {"t": 47.68, "name": "shimmer",   "gainDb": -22, "seed": 17, "dur": 1.1},   # emotional peak
    {"t": 57.68, "name": "bell",      "gainDb": -20, "seed": 18, "dur": 1.5},   # "sino ba talaga ang lumalayo?"
    {"t": 59.60, "name": "swish",     "gainDb": -22, "seed": 19, "dur": 0.45},  # S7 outro transition
    {"t": 59.70, "name": "bell",      "gainDb": -22, "seed": 20, "dur": 1.2},   # Josh outro wave
    {"t": 65.80, "name": "sparkle",   "gainDb": -19, "seed": 21, "dur": 0.85},  # "Follow ka." CTA
]

mix = voice + mus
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
    x = x / (np.abs(x).max() + 1e-12) * vrms * (10 ** (c["gainDb"] / 20)) * 2.5
    i0 = int(c["t"] * SR)
    n = min(len(x), N - i0)
    if n > 0 and i0 >= 0:
        pan = ((c["seed"] % 3) - 1) * 0.22
        mix[i0:i0 + n, 0] += x[:n, 0] * (1.0 - max(0.0, pan))
        mix[i0:i0 + n, 1] += x[:n, 1] * (1.0 + min(0.0, pan))
        used += 1

peak = np.abs(mix).max() + 1e-12
if peak > 0.92:
    mix *= 0.92 / peak

os.makedirs(os.path.join(ROOT, "renders"), exist_ok=True)
json.dump({"cues": CUES}, open(os.path.join(ROOT, "renders", "sfx-cues.json"), "w"), indent=1)
raw_out = os.path.join(ROOT, "renders", "voiced-mix-raw.wav")
wavfile.write(raw_out, SR, (mix * 32767).astype(np.int16))
print(f"wrote {raw_out} ({DUR:.2f}s, vrms={vrms:.4f}, {used}/{len(CUES)} SFX cues active)")
