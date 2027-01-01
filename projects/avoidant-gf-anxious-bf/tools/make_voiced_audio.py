"""Build voiced mix for "Avoidant GF and Anxious BF":
- Real Kuya Pedro Penduko v4 take (74.92s) -> 74.93s @ 48kHz stereo
- Music: Music/Alex Crichton - Merry Christmas, i miss you (Lyrics).mp3 (Josh explicit pick 2026-12-25)
  * Gentle EQ dip around 2.2 kHz + soft 7.2 kHz low-pass so English vocals tuck smoothly under Tagalog narration
  * Bed RMS ~20.5 dB under active voice + smooth sidechain duck (-6.5 dB while speaking) + gentle fades
- Hydra Python SFX cues synced to exact real narration beats (buzz, typing, send pop, sigh, chimes, sparkle)
Output: renders/voiced-mix-raw.wav (loudnormed to renders/voiced-mix.wav @ -14.6 LUFS / -1.6 dBTP)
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
DUR = 74.93
N = int(round(DUR * SR))

VOICE_MP3 = "/home/woopsy/project/AiContent/Narration/avoidant-gf-anxious-bf/ElevenLabs_2026-12-25_KuyaPedro-original.mp3"
MUSIC_MP3 = "/home/woopsy/project/AiContent/Music/Alex Crichton - Merry Christmas, i miss you (Lyrics).mp3"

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

# 2. Alex Crichton bed: vocal-pocket EQ so sung vocals tuck gently under Kuya Pedro
m_af = "highpass=f=50,equalizer=f=2200:width_type=q:width=1.4:g=-4.5,lowpass=f=7200"
mus = decode(MUSIC_MP3, af=m_af, dur=DUR + 1.0)
if len(mus) < N:
    mus = np.tile(mus, (int(np.ceil(N / len(mus))), 1))
mus = mus[:N].copy()
mrms = np.sqrt(np.mean(mus ** 2) + 1e-12)
mus *= (vrms * 10 ** (-20.5 / 20)) / mrms

env = signal.lfilter([1 - 0.9996], [1, -0.9996], np.abs(v_mono))
env = np.clip(env / (np.percentile(env[active], 92) + 1e-12), 0, 1)
duck = 1.0 - 0.52 * env  # extra ~ -6.4 dB while speaking
mus *= duck[:, None]

fi, fo = int(0.8 * SR), int(2.4 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]
mus[-fo:] *= np.linspace(1, 0, fo)[:, None]

# 3. Story-matched Hydra Python SFX cues (exact real narration beats!)
CUES = [
    {"t": 0.06,  "name": "bell",      "gainDb": -21, "seed": 1,  "dur": 1.2},   # Josh intro wave
    {"t": 1.84,  "name": "shimmer",   "gainDb": -22, "seed": 2,  "dur": 0.9},   # Hook Option 2 question
    {"t": 5.02,  "name": "swish",     "gainDb": -22, "seed": 3,  "dur": 0.45},  # S2 night bedroom transition
    {"t": 6.75,  "name": "blip",      "gainDb": -21, "seed": 4,  "dur": 0.24},  # Camille online dot
    {"t": 11.30, "name": "pop",       "gainDb": -21, "seed": 5,  "dur": 0.22},  # Past chat bubble shown
    {"t": 13.39, "name": "phonebuzz", "gainDb": -20, "seed": 6,  "dur": 0.55},  # "Seen. Walang reply."
    {"t": 15.62, "name": "typing",    "gainDb": -21, "seed": 7,  "dur": 1.4},   # "Kaya nag-type na naman siya..."
    {"t": 19.95, "name": "pop",       "gainDb": -19, "seed": 8,  "dur": 0.22},  # Send "Sorry kung makulit ako..."
    {"t": 21.43, "name": "sigh",      "gainDb": -24, "seed": 9,  "dur": 0.85},  # "...tapos nagsisi agad."
    {"t": 28.20, "name": "swish",     "gainDb": -21, "seed": 10, "dur": 0.45},  # S4 cafe dusk transition
    {"t": 28.36, "name": "lownote",   "gainDb": -20, "seed": 11, "dur": 2.2},   # Shareable quote weight
    {"t": 34.45, "name": "swish",     "gainDb": -22, "seed": 12, "dur": 0.45},  # S5 rainy window transition
    {"t": 37.80, "name": "shimmer",   "gainDb": -23, "seed": 13, "dur": 1.0},   # Camille emotional beat
    {"t": 43.45, "name": "swish",     "gainDb": -21, "seed": 14, "dur": 0.45},  # S6 sunset chase transition
    {"t": 45.72, "name": "reverse",   "gainDb": -23, "seed": 15, "dur": 0.7},   # lalong lumalayo
    {"t": 51.65, "name": "swish",     "gainDb": -22, "seed": 16, "dur": 0.45},  # S7 cafe empathy transition
    {"t": 57.22, "name": "ding",      "gainDb": -22, "seed": 17, "dur": 0.55},  # "Hindi lahat ng tahimik..."
    {"t": 60.23, "name": "ding",      "gainDb": -22, "seed": 18, "dur": 0.55},  # "At hindi lahat ng nagtatanong..."
    {"t": 63.00, "name": "swish",     "gainDb": -21, "seed": 19, "dur": 0.45},  # S8 sunset bench payoff
    {"t": 64.02, "name": "pop",       "gainDb": -19, "seed": 20, "dur": 0.24},  # "Okay ako, bukas tayo mag-usap"
    {"t": 67.37, "name": "sparkle",   "gainDb": -21, "seed": 21, "dur": 1.0},   # "...sapat na para kumalma"
    {"t": 69.50, "name": "swish",     "gainDb": -22, "seed": 22, "dur": 0.45},  # S9 Josh outro transition
    {"t": 69.70, "name": "bell",      "gainDb": -22, "seed": 23, "dur": 1.2},   # Josh comment Q
    {"t": 74.16, "name": "sparkle",   "gainDb": -19, "seed": 24, "dur": 0.85},  # "Follow ka." thumb + wink CTA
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
