"""Ang Upuan ni Tatay — untrimmed voice, Josh's local track and timed Foley.
Run Python with NumPy, SciPy and FFmpeg. Use --stems to keep pre-master buses.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfiltfilt

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT.parents[3]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "studio/audio"))
import hydra_sfx as fx
from dsp import (SR, bp, db, expdec, fade, hp, lp, noise, place, reverb, rms_db,
                 secs, sine, stereo, t_axis, write_wav)
from hydra_mix import loud50, envelope

SOURCE = ROOT / "Narration" / PROJECT.name
MUSIC = ROOT / "Music" / "Alex Crichton - Merry Christmas, i miss you (Lyrics).mp3"
OUT = PROJECT / "renders"
N = 3150 * SR // 30
CUES = json.loads((PROJECT / "data/sfx-cues.json").read_text())
BEDS = {"kitchen", "night", "street", "morning"}


def read(file, channels, seconds=None, start=0):
    args = ["ffmpeg", "-v", "error", "-ss", str(start), "-i", str(file)]
    if seconds:
        args += ["-t", str(seconds)]
    raw = subprocess.check_output(args + ["-ar", str(SR), "-ac", str(channels), "-f", "f32le", "-"])
    samples = np.frombuffer(raw, "<f4")
    return samples if channels == 1 else samples.reshape(-1, 2)


def ramp(length, points):
    times, gains = zip(*points)
    return np.interp(t_axis(length), times, gains).astype("f")


def voice_bus():
    src = read(SOURCE / "original.mp3", 1)
    if abs(len(src) - 5039334) > 1:
        raise ValueError("Recording changed. Recheck speech and Foley timings.")
    b = butter(2, 60, btype="highpass", fs=SR, output="sos")
    voice = np.pad(sosfiltfilt(b, src).astype("f"), (0, N - len(src)))
    # Ride each line across breath boundaries. Retain quieter confessional pacing.
    phrases = json.loads((SOURCE / "phrases.json").read_text())
    points = []
    last = 0
    for cue in phrases:
        start, end = cue["s"], cue["e"]
        level = rms_db(voice[secs(start):secs(end)])
        gain = np.clip(.69 * (-25 - level), -3.3, 5.5)
        boundary = .5 * (start + last)
        points.extend([(boundary - .075, points[-1][1] if points else gain),
                       (boundary + .075, gain)])
        last = end
    voice *= db(ramp(N, points))
    # A hint of speaker EQ for the single quoted line, with the dry voice still centred.
    segment = voice[secs(28.83):secs(31.24)]
    speaker = sosfiltfilt(butter(2, [275, 4600], fs=SR, btype="bandpass", output="sos"), segment)
    speaker *= db(rms_db(segment) - rms_db(speaker))
    segment += fade(.24 * (speaker - segment), .12, .19)
    # Preserve the very last vowel and release over only the last 1.5 ms of the file.
    voice[:len(src)][-secs(.0015):] *= np.linspace(1, 0, secs(.0015))
    duck = envelope(voice, att=.022, rel=.175)
    duck = uniform_filter1d(duck, secs(.070), origin=-secs(.028))
    return voice, np.minimum(1., duck * 1.15)


def score(duck):
    # Use only sections from the selected local file. The music falls out for
    # the clock, incoming call and revelation. Reprise the soft intro before
    # the instrumental outro, with the first guitar downbeat at 83.21 s.
    bed = np.zeros((N, 2), "f")
    opening = read(MUSIC, 2, 63.42)
    mid = opening.mean(1)
    side = (opening[:, 0] - opening[:, 1]) * .5
    # Attenuate the centre vocal range in the sung section without folding
    # the guitar and chimes into mono. Keep the bass and ambience.
    vocal = ramp(len(mid), [(18.06, 0), (18.65, 1)])
    band = butter(2, [185, 5600], btype="bandpass", output="sos", fs=SR)
    mid -= sosfiltfilt(band, mid) * (.12 + .70 * vocal)
    side *= 1 - .22 * vocal
    opening = np.column_stack((mid + side, mid - side))
    opening *= db(ramp(len(mid), [(0, -14.5), (8.85, -14.5), (9.19, -19.8),
                                    (18.08, -19.8), (19.04, -17.3), (27.9, -17.3),
                                    (28.95, -20), (30.85, -20), (31.63, -17.5),
                                    (43, -17.5), (46.64, -20.5), (52, -20.5),
                                    (54.45, -23.5), (55.5, -21), (61.22, -21)]))[:, None]
    place(bed, fade(opening, .27, 2.2), 0)
    # Start the return as the mother reaches for the envelope.
    intro = fade(read(MUSIC, 2, 9.13), 1.3, .57)
    place(bed, intro, secs(74.01), db(-15.8))
    tail = read(MUSIC, 2, 22.34, 225.80)
    tail = fade(tail, .54, .42)
    tail *= db(ramp(len(tail), [(0, -19), (3, -19.8), (8.8, -17.5),
                                (13.5, -15), (16.2, -15), (16.65, -9)]))[:, None]
    place(bed, tail, secs(82.66))
    bed *= db(-6.7 * duck)[:, None]
    return hp(bed, 49)


def contact(kind, dur, pitch, seed):
    """Small objects, bell resonances and fabric, with different damping per material."""
    n = secs(dur)
    t = t_axis(n)
    air = noise(n, seed)
    if kind == "tick":
        x = fx.res(air, 2070 * pitch, 12) * expdec(n, .006)
        x += fx.res(air, 920 * pitch, 8) * expdec(n, .018)
    elif kind in ("china", "cutlery"):
        ratio = 1.38 if kind == "cutlery" else 1.0
        x = fx.thump(n, 350, 140, .024, .2, seed) * .49
        x += .29 * bp(air, 450, 5010) * expdec(n, .012)
        for f, level, decay in [(952, .46, .09), (1785, .3, .072), (2954, .2, .055), (4050, .06, .03)]:
            x += level * sine(f * ratio * pitch, n) * expdec(n, decay / ratio)
        x += np.roll(x, secs(.066)) * (.31 if kind == "cutlery" else .21)
        if kind == "cutlery":
            x += .10 * bp(air, 1730, 3300) * fx.bell_env(n, 1.6)
    elif kind in ("timber", "shell"):
        x = fx.thump(n, 240 * pitch, 96 * pitch, .064, .4, seed)
        for f, q in [(298, 9), (550, 15), (990, 21)]:
            x += fx.res(air, f * pitch, q) * expdec(n, .04)
        if kind == "shell":
            x += .14 * sine(798, n) * expdec(n, .13)
            x += .23 * np.roll(x, secs(.188))
    elif kind == "slipper":
        x = fx.step(.26, seed, pitch * 1.2, surface="sand")[:, 0]
        x = np.pad(x, (0, n-len(x)))
        x += .15 * bp(air, 410, 2100) * fx.bell_env(n, 2.0)
        x += .21 * sine(fx.glide(584, 785, n) * pitch, n) * expdec(n, .07)
    elif kind == "wick":
        x = .31 * bp(air, 391, 2026) * fx.bell_env(n)
        x += .18 * fx.crackle(n, 14, seed + 1, 2300, .002)
    elif kind == "page":
        x = .4 * fx.paper(dur, seed, pitch)[:, 0] + .58 * fx.cloth(dur, seed + 1, .45 * pitch)[:, 1]
        x += .22 * bp(air, 210, 1110) * fx.bell_env(n, 1.6)
    elif kind == "belfry":
        x = .3 * bp(air, 300, 2000) * expdec(n, .08)
        for f, g, d in [(164, .54, 1.21), (331, 1, .94), (394, .56, .66), (490, .34, .57),
                        (655, .63, .88), (867, .29, .39), (1157, .28, .41), (1424, .15, .21)]:
            x += g * (sine(f, n) + .28 * sine(f + 1.37, n)) * expdec(n, d)
        return reverb(stereo(fade(x, .006, .42)), 3.55, .46, 93, 4100)
    elif kind in ("ring", "buzz", "connect"):
        # Haptics and an electronic trilling ring, separate from the music.
        motor = 167 + 22 * np.sin(t * 13) - 92 * expdec(n, .012)
        x = sine(motor, n) + .49 * sine(2 * motor, n) + .18 * bp(air, 510, 2400)
        x *= fade(np.ones(n, "f"), .038, .16)
        if kind == "connect":
            x = sine(900 + 193 * (t > .082), n) * expdec(n, .103)
        elif kind == "ring":
            trill = 881 + 162 * (np.sin(2 * np.pi * 14 * t) > 0)
            tones = .79 * sine(trill, n) + .18 * sine(trill * 2, n)
            x += tones * ramp(n, [(0, 0), (.01, 1), (.21, .88), (.226, 0),
                                 (.29, 0), (.303, 1), (.5, .77), (.54, 0)])
    else:
        return getattr(fx, kind)(dur=dur, pitch=pitch, seed=seed)
    return reverb(stereo(x), .66, .15, 15, 4000)

def effects(duck):
    foley = np.zeros((N, 2), dtype="f")
    report = []
    for i, cue in enumerate(CUES):
        kind, pan, start = cue["name"], cue["pan"], secs(cue["t"])
        sound = contact(kind, cue["dur"], cue["pitch"], 327+i)
        ambience = kind in BEDS
        if ambience:
            sound = fade(sound, .52, .52)
        else:
            sound = fade(sound, .0006, min(cue["dur"] * .17, .048))
        sound *= np.sqrt([1 - pan, 1 + pan])
        level = rms_db(sound) if ambience else loud50(sound)
        if level < -90 or start + len(sound) > N:
            raise ValueError(cue)
        sound *= db(-24.5 + cue["gain"] - level)
        sound *= db((-4 if ambience else -2.25) * duck[start:start+len(sound)])[:, None]
        place(foley, sound, start)
        report.append({"name": kind, "t": cue["t"], "max50_before_master": round(float(loud50(sound)), 1)})
    return hp(foley, 47), report


def measure(waveform):
    command = ["ffmpeg", "-v", "info", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2",
               "-i", "-", "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"]
    result = subprocess.run(command, input=waveform.astype("<f4", copy=False).tobytes(),
                            capture_output=True, check=True)
    log = result.stderr.decode().split("Summary:")[-1]
    return {k: float(re.search(pattern, log)[1]) for k, pattern in
            (("LUFS", r"I:\s*(-?[\d.]+)"), ("dBTP", r"Peak:\s*(-?[\d.]+)"), ("LRA", r"LRA:\s*([\d.]+)"))}


def master(x):
    # Feed-forward stereo-linked limiter. Symmetric lookahead preserves sync.
    peaks = maximum_filter1d(np.max(np.abs(x), axis=1), secs(.012) + 1)
    target = -14.1
    ceiling = -2.45
    gain = db(target - measure(x)["LUFS"])
    for _ in range(5):
        env = np.minimum(gain, db(ceiling) / np.maximum(peaks, 1e-8))
        for _ in range(2):
            env = uniform_filter1d(env, secs(.004)+1)
        y = x * env[:, None]
        levels = measure(y)
        if abs(levels["LUFS"] - target) <= .101 and levels["dBTP"] <= -2:
            print("Limiter active on %.2f%% of frames" % (100 * (env < gain * .998).mean()))
            return y
        gain *= db(target - levels["LUFS"])
        ceiling -= max(0, levels["dBTP"] + 2.18)
    raise ValueError(levels)


def main(keep_stems=False):
    OUT.mkdir(exist_ok=True)
    voice, duck = voice_bus()
    music = score(duck)
    foley, cues = effects(duck)
    report = {name: round(float(rms_db(s)), 1) for name, s in
              [("voice_dBFS", voice), ("music_dBFS", music), ("foley_dBFS", foley)]}
    print("Pre-master", report, "cues", len(cues))
    if keep_stems:
        for name, s in [("voice", voice), ("music", music), ("foley", foley)]:
            write_wav(OUT / f"{name}-premaster.wav", s)
    mix = master(voice[:, None] + music + foley)
    assert np.isfinite(mix).all() and abs(mix).max() < 1
    file = OUT / "voiced-mix.wav"
    write_wav(file, mix)
    rate, wav = wavfile.read(file)
    assert rate == SR == 48000 and wav.shape == (5040000, 2)
    report.update(measure(wav / np.float32(32768)))
    print("Printed mix", report)
    report["cues"] = cues
    (OUT / "sound-report.json").write_text(json.dumps(report, indent=2)+"\n")


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--stems", action="store_true")
    main(args.parse_args().stems)
