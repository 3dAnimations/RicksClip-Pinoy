"""Build voiced mix for Assurance vs. Reassurance:
- Real Kuya Pedro Penduko (v4, s45/sim80) MP3 (95.32s) + 3.48s music tail = 98.80s @ 48kHz stereo
- Supplied track: Music/Alex Crichton - Merry Christmas, i miss you (Lyrics).mp3
  * Gentle EQ dip around 2.2 kHz + soft 6.5 kHz low-pass so English vocals tuck smoothly under Tagalog narration
  * Bed RMS ~21 dB under voice RMS + smooth sidechain duck (-6.5 dB while speaking), blooming +5 dB during closing tail
- 28 calm, story-matched Hydra Python SFX cues placed at real spoken moments (subtle & emotional, zero cartoon harshness)
Output: renders/voiced-mix-raw.wav (loudnormed in shell to renders/voiced-mix.wav @ -14.5 LUFS / -1.8 dBTP)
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
DUR = 98.80
N = int(round(DUR * SR))

VOICE_MP3 = "/home/woopsy/project/AiContent/Narration/assurance-vs-reassurance/ElevenLabs_2026-12-22_KuyaPedro-original.mp3"
MUSIC_MP3 = "/home/woopsy/project/AiContent/Music/Alex Crichton - Merry Christmas, i miss you (Lyrics).mp3"

def decode(path, af=None, dur=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if af: cmd += ["-af", af]
    if dur: cmd += ["-t", str(dur)]
    cmd += ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

# 1. Warm voice stem (subtle gentle broadcast compression, no speed/pitch change)
v_af = "highpass=f=75,acompressor=threshold=-20dB:ratio=2.4:attack=12:release=140:makeup=2dB"
v_raw = decode(VOICE_MP3, af=v_af)
voice = np.zeros((N, 2), dtype=np.float64)
vn = min(len(v_raw), N)
voice[:vn] = v_raw[:vn]

# Compute active voice RMS for balanced bed calibration
v_mono = voice.mean(1)
active = np.abs(v_mono) > 0.015
vrms = np.sqrt(np.mean(v_mono[active] ** 2) + 1e-12)

# 2. Music bed: vocal-pocket EQ + ducking + gentle ending tail bloom
m_af = "equalizer=f=2200:t=q:w=1.2:g=-4.0,lowpass=f=6800,highpass=f=50"
mus = decode(MUSIC_MP3, af=m_af, dur=DUR + 1.0)
if len(mus) < N:
    mus = np.tile(mus, (int(np.ceil(N / len(mus))), 1))
mus = mus[:N].copy()
mrms = np.sqrt(np.mean(mus ** 2) + 1e-12)
mus *= (vrms * 10 ** (-20.0 / 20)) / mrms

# Envelope follower for sidechain ducking
env = signal.lfilter([1 - 0.9996], [1, -0.9996], np.abs(v_mono))
env = np.clip(env / (np.percentile(env[active], 92) + 1e-12), 0, 1)
duck = 1.0 - 0.52 * env  # extra ~ -6.4 dB while speaking

# Gentle swell on the closing 3.8s quote tail (95.0 -> 98.8s)
tail_t = np.arange(N) / SR
tail_boost = np.clip((tail_t - 94.8) / 1.4, 0, 1)
duck = duck * (1.0 + 0.72 * tail_boost)

mus *= duck[:, None]
fi, fo = int(1.0 * SR), int(2.6 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]
mus[-fo:] *= np.linspace(1, 0, fo)[:, None]

# 3. Subtle story-matched Hydra Python SFX cues (real timestamps!)
CUES = [
    # Scene 1: kwartho (Josh intro + Mica checking phone)
    {"t": 0.08,  "name": "bell",      "gainDb": -22, "seed": 1,  "dur": 1.4},
    {"t": 1.85,  "name": "phonebuzz", "gainDb": -22, "seed": 2,  "dur": 0.7},
    {"t": 2.95,  "name": "typing",    "gainDb": -25, "seed": 3,  "dur": 0.8},
    {"t": 5.32,  "name": "blip",      "gainDb": -21, "seed": 4,  "dur": 0.25},
    {"t": 10.55, "name": "lownote",   "gainDb": -20, "seed": 5,  "dur": 2.2},
    # Scene 2: park (Assurance vs Reassurance)
    {"t": 15.35, "name": "swish",     "gainDb": -23, "seed": 6,  "dur": 0.45},
    {"t": 16.40, "name": "morning",   "gainDb": -29, "seed": 7,  "dur": 5.5},
    {"t": 19.65, "name": "holo",      "gainDb": -23, "seed": 8,  "dur": 0.65},
    {"t": 23.60, "name": "sparkle",   "gainDb": -22, "seed": 9,  "dur": 0.9},
    {"t": 28.40, "name": "shimmer",   "gainDb": -23, "seed": 10, "dur": 1.1},
    # Scene 3: kapehan (Grand gestures vs "Love, okay lang ba tayo?")
    {"t": 32.00, "name": "swish",     "gainDb": -23, "seed": 11, "dur": 0.45},
    {"t": 33.40, "name": "pour",      "gainDb": -28, "seed": 12, "dur": 1.7},
    {"t": 37.80, "name": "plop",      "gainDb": -23, "seed": 13, "dur": 0.25},
    {"t": 42.10, "name": "reverse",   "gainDb": -24, "seed": 14, "dur": 0.9},
    {"t": 44.50, "name": "glass_tap", "gainDb": -22, "seed": 15, "dur": 0.4},
    {"t": 47.90, "name": "sparkle",   "gainDb": -21, "seed": 16, "dur": 1.0},
    {"t": 50.80, "name": "sigh",      "gainDb": -27, "seed": 17, "dur": 0.8},
    # Scene 4: terrace (Psychology, WORDS/ACTIONS/TIWALA)
    {"t": 54.18, "name": "swish",     "gainDb": -23, "seed": 18, "dur": 0.45},
    {"t": 55.60, "name": "holo",      "gainDb": -23, "seed": 19, "dur": 0.7},
    {"t": 59.30, "name": "shimmer",   "gainDb": -22, "seed": 20, "dur": 1.1},
    {"t": 67.10, "name": "lownote",   "gainDb": -23, "seed": 21, "dur": 1.8},
    {"t": 74.34, "name": "ding",      "gainDb": -24, "seed": 22, "dur": 0.55},
    {"t": 75.34, "name": "pop",       "gainDb": -24, "seed": 23, "dur": 0.2},
    {"t": 76.25, "name": "sparkle",   "gainDb": -22, "seed": 24, "dur": 0.9},
    # Scene 5: gabi_park (Bench hold-hands realization)
    {"t": 77.35, "name": "swish",     "gainDb": -23, "seed": 25, "dur": 0.45},
    {"t": 83.20, "name": "cloth",     "gainDb": -25, "seed": 26, "dur": 0.55},
    # Scene 6: daan (Sunset walk-away + closing quote tail)
    {"t": 90.05, "name": "swish",     "gainDb": -23, "seed": 27, "dur": 0.45},
    {"t": 93.72, "name": "heartbeat", "gainDb": -23, "seed": 28, "dur": 1.2},
    {"t": 95.18, "name": "bell",      "gainDb": -20, "seed": 29, "dur": 2.0},
    {"t": 95.30, "name": "sparkle",   "gainDb": -21, "seed": 30, "dur": 1.1},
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
    x = x / (np.abs(x).max() + 1e-12) * vrms * (10 ** (c["gainDb"] / 20)) * 2.4
    i0 = int(c["t"] * SR)
    n = min(len(x), N - i0)
    if n > 0 and i0 >= 0:
        pan = ((c["seed"] % 3) - 1) * 0.22
        mix[i0:i0 + n, 0] += x[:n, 0] * (1.0 - max(0.0, pan))
        mix[i0:i0 + n, 1] += x[:n, 1] * (1.0 + min(0.0, pan))
        used += 1

# Soft limiter headroom before ffmpeg loudnorm
peak = np.abs(mix).max() + 1e-12
if peak > 0.92:
    mix *= 0.92 / peak

os.makedirs(os.path.join(ROOT, "renders"), exist_ok=True)
json.dump({"cues": CUES}, open(os.path.join(ROOT, "renders", "sfx-cues.json"), "w"), indent=1)
raw_out = os.path.join(ROOT, "renders", "voiced-mix-raw.wav")
wavfile.write(raw_out, SR, (mix * 32767).astype(np.int16))
print(f"wrote {raw_out} ({DUR:.2f}s, vrms={vrms:.4f}, {used}/{len(CUES)} SFX cues active)")
