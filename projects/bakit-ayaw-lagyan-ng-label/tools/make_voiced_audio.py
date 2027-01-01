"""Build voiced mix for "Bakit Ayaw Nating Lagyan Ng Label?" (Situationship).
Ready to run the instant Josh sends the Kuya Pedro MP3 + Music/ pick!
Usage:
  VOICE_MP3=/path/to/voice.mp3 MUSIC_MP3="/home/woopsy/project/AiContent/Music/..." \
    python3 tools/make_voiced_audio.py
Optionally reads renders/sfx-cues.json (retimed to real phrases) or falls back to renders/sfx-preview-cues.json.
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
VOICE_MP3 = os.environ.get("VOICE_MP3", "/home/woopsy/project/AiContent/Narration/bakit-ayaw-lagyan-ng-label/ElevenLabs_2026-12-26_KuyaPedro-original.mp3")
MUSIC_MP3 = os.environ.get("MUSIC_MP3", "/home/woopsy/project/AiContent/Music/Totoong tayo.mp3")
MUSIC_SS = float(os.environ.get("MUSIC_SS", "2.44")) # skip silent lead-in of Totoong tayo.mp3
if not os.path.exists(VOICE_MP3):
    raise SystemExit(f"Missing VOICE_MP3: {VOICE_MP3}")
if not MUSIC_MP3 or not os.path.exists(MUSIC_MP3):
    raise SystemExit("Set MUSIC_MP3 explicitly from Music/ after Josh chooses the track.")

def decode(path, af=None, dur=None, ss=None):
    cmd = ["ffmpeg", "-v", "error"]
    if ss:
        cmd += ["-ss", str(ss)]
    cmd += ["-i", path]
    if af:
        cmd += ["-af", af]
    if dur:
        cmd += ["-t", str(dur)]
    cmd += ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

v_af = "highpass=f=75,acompressor=threshold=-20dB:ratio=2.4:attack=12:release=140:makeup=2dB"
voice = decode(VOICE_MP3, af=v_af)
DUR = float(os.environ.get("TOTAL_DUR", "70.13"))
N = int(round(DUR * SR))
vbuf = np.zeros((N, 2), dtype=np.float64)
vbuf[:min(len(voice), N)] = voice[:N]
voice = vbuf

v_mono = voice.mean(1)
active = np.abs(v_mono) > 0.015
vrms = np.sqrt(np.mean(v_mono[active] ** 2) + 1e-12)

m_af = "highpass=f=50,equalizer=f=2200:width_type=q:width=1.4:g=-4.5,lowpass=f=7200"
mus = decode(MUSIC_MP3, af=m_af, dur=DUR + 1.0, ss=MUSIC_SS if MUSIC_SS > 0 else None)
if len(mus) < N:
    mus = np.tile(mus, (int(np.ceil(N / len(mus))), 1))
mus = mus[:N].copy()
mrms = np.sqrt(np.mean(mus ** 2) + 1e-12)
mus *= (vrms * 10 ** (-20.0 / 20)) / mrms

env = signal.lfilter([1 - 0.9996], [1, -0.9996], np.abs(v_mono))
env = np.clip(env / (np.percentile(env[active], 92) + 1e-12), 0, 1)
duck = 1.0 - 0.52 * env
mus *= duck[:, None]

fi, fo = int(0.8 * SR), int(2.4 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]
mus[-fo:] *= np.linspace(1, 0, fo)[:, None]

# Retimed Hydra Python SFX cues synced to exact real Kuya Pedro phrases (data/phrases.json)
CUES = [
    {"t": 0.06,  "name": "bell",      "gainDb": -21, "seed": 1,  "dur": 1.2},  # Josh intro wave
    {"t": 1.77,  "name": "shimmer",   "gainDb": -22, "seed": 2,  "dur": 0.9},  # OKAY TAYO EH sticker
    {"t": 6.97,  "name": "blip",      "gainDb": -21, "seed": 3,  "dur": 0.24}, # BAKIT WALANG LABEL?
    {"t": 8.95,  "name": "swish",     "gainDb": -22, "seed": 4,  "dur": 0.45}, # diagonal wipe -> S2 overpass split
    {"t": 9.35,  "name": "heartbeat", "gainDb": -24, "seed": 5,  "dur": 1.5},  # pulsing heart divider
    {"t": 13.33, "name": "swish",     "gainDb": -22, "seed": 6,  "dur": 0.45}, # diagonal wipe -> S3 7-TWENTY rain
    {"t": 14.85, "name": "pop",       "gainDb": -19, "seed": 7,  "dur": 0.22}, # sent "Ano na tayo?"
    {"t": 15.97, "name": "phonebuzz", "gainDb": -20, "seed": 8,  "dur": 0.55}, # SEEN 11:42 PM
    {"t": 17.00, "name": "typing",    "gainDb": -22, "seed": 9,  "dur": 1.35}, # typing dots (ends at "nawala." 18.44)
    {"t": 19.36, "name": "typing",    "gainDb": -21, "seed": 10, "dur": 1.95}, # draft "gusto ko ng klaro..."
    {"t": 21.81, "name": "reverse",   "gainDb": -21, "seed": 11, "dur": 0.55}, # "Binura mo rin."
    {"t": 22.68, "name": "swish",     "gainDb": -22, "seed": 12, "dur": 0.45}, # diagonal wipe -> S4 ihawan alley
    {"t": 23.03, "name": "lownote",   "gainDb": -21, "seed": 13, "dur": 2.1},  # shareable line
    {"t": 25.07, "name": "sizzle",    "gainDb": -29, "seed": 14, "dur": 2.2},  # subtle ihawan sizzle bed
    {"t": 28.60, "name": "swish",     "gainDb": -22, "seed": 15, "dur": 0.45}, # diagonal wipe -> S5 jeepney stop
    {"t": 28.92, "name": "rainroof",  "gainDb": -31, "seed": 16, "dur": 7.8},  # rain ambiance under Miguel
    {"t": 35.65, "name": "sigh",      "gainDb": -24, "seed": 17, "dur": 0.85}, # "biglang tahimik ang chat."
    {"t": 37.05, "name": "swish",     "gainDb": -22, "seed": 18, "dur": 0.45}, # diagonal wipe -> S6 baywalk dawn
    {"t": 37.39, "name": "morning",   "gainDb": -30, "seed": 19, "dur": 7.0},  # dawn air
    {"t": 44.08, "name": "ding",      "gainDb": -22, "seed": 20, "dur": 0.55}, # "Walang label, walang pangako"
    {"t": 47.87, "name": "swish",     "gainDb": -22, "seed": 21, "dur": 0.45}, # diagonal wipe -> S7 close-in
    {"t": 53.53, "name": "shimmer",   "gainDb": -23, "seed": 22, "dur": 0.9},  # "o gusto mo lang ng katiyakan"
    {"t": 56.63, "name": "sparkle",   "gainDb": -21, "seed": 23, "dur": 1.0},  # "Sofia, ..." reframe smile
    {"t": 61.89, "name": "swish",     "gainDb": -22, "seed": 24, "dur": 0.45}, # diagonal wipe -> S8 Josh outro
    {"t": 62.24, "name": "bell",      "gainDb": -22, "seed": 25, "dur": 1.2},  # comment Q sticker
    {"t": 69.40, "name": "sparkle",   "gainDb": -19, "seed": 26, "dur": 0.70}, # "Follow ka." thumb/wink
]
json.dump({"cues": CUES}, open(os.path.join(ROOT, "renders", "sfx-cues.json"), "w"), indent=1)
cues = CUES

mix = voice + mus
used = 0
for c in cues:
    ent = sfx.LIB.get(c["name"])
    if ent is None:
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
    x = x / (np.abs(x).max() + 1e-12) * vrms * (10 ** (c.get("gainDb", -21) / 20)) * 2.5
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

out = os.path.join(ROOT, "renders", "voiced-mix-raw.wav")
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print(f"wrote {out} ({DUR:.2f}s, {used}/{len(cues)} SFX cues active)")
