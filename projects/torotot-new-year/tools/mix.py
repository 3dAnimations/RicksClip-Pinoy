"""Torotot ra? Original recording and local foley, Python 3 with NumPy, SciPy and FFmpeg."""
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
sys.path.insert(0, str(ROOT / 'studio/audio'))
import hydra_sfx
from dsp import SR, db, fade, rms_db, secs, write_wav

N = 792 * SR // 30
SOURCE = ROOT / 'Narration' / PROJECT.name / 'original.wav'
if not SOURCE.exists():
    SOURCE = SOURCE.with_suffix('.m4a')
CUES = json.loads((PROJECT / 'data/sfx-cues.json').read_text())
OUT = PROJECT / 'renders/voiced-mix.wav'


def load(file, speed=1):
    # Playback rate variation is applied only to the short sound effects.
    filters = [] if speed == 1 else ['-af', f'asetrate={round(SR*speed)},aresample={SR}']
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(file), *filters,
                                   '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').reshape(-1, 2)


def dialogue(x):
    # Remove handling rumble without delaying speech. Ride the softer lines
    # between the nearer voices. The peak laughter still leads the reactions.
    y = sosfiltfilt(butter(2, 68, fs=SR, btype='highpass', output='sos'), x, axis=0)
    rides = [(0, 2), (1.5, 2), (1.68, -2.4), (2.02, -2), (2.51, 2), (3, 2),
             (4.2, 4), (4.92, 4), (5.3, 5.5), (7.42, 5), (8.98, 4.8),
             (9.69, 0), (10, -2.7), (10.42, -2.5), (10.95, 1.2),
             (13.15, 1.3), (13.5, .3), (15.21, .25), (15.33, -2.4),
             (16.68, -2.4), (17.1, 2.5), (17.73, 2.5), (17.95, -1.9),
             (18.39, -1.9), (18.89, 5), (20.67, 4.1), (21.32, 1.8),
             (21.49, -2.4), (21.97, -2.4), (22.46, 0), (24.63, 0),
             (25.18, 3.7), (25.55, 3.7), (25.64, -1.3), (25.95, -1.3),
             (26.05, 2.9)]
    times, values = zip(*rides)
    y *= db(np.interp(np.arange(len(x))/SR, times, values))[:, None]
    return np.pad(y, ((0, N-len(x)), (0, 0)))


def foley():
    stem = np.zeros((N, 2), np.float64)
    for i, cue in enumerate(CUES):
        name, pitch, d = cue['name'], cue['pitch'], cue['duration']
        if name.endswith('.wav'):
            fx = load(ROOT / 'Sounds/toonstick-sfx' / name, pitch)
        else:
            fx = getattr(hydra_sfx, name)(dur=d, pitch=pitch, seed=835+i)
        fx = fade(fx[:secs(d)], .0007, min(.035, d*.2))
        pan = cue['pan']
        fx *= np.sqrt([1-pan, 1+pan])
        assert np.max(np.abs(fx)) > 1e-6, name
        start = secs(cue['t'])
        stem[start:start+len(fx)] += fx * db(cue['level'] - rms_db(fx))
    return stem


def measure(data):
    meter = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-f', 'f32le',
                            '-ar', str(SR), '-ac', '2', '-i', '-', '-af',
                            'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'],
                           input=data.astype('<f4').tobytes(), capture_output=True, check=True)
    log = meter.stderr.decode().split('Summary:')[-1]
    return tuple(float(re.search(p, log)[1]) for p in
                 (r'I:\s*(-?[\d.]+)', r'Peak:\s*(-?[\d.]+)', r'LRA:\s*([\d.]+)'))


def master(x):
    # Stereo-linked symmetrical lookahead, no latency. Leave headroom for AAC.
    ceiling = -3.05
    peaks = maximum_filter1d(np.max(abs(x), axis=1), secs(.008)+1)
    gain = db(-14 - measure(x)[0])
    for _ in range(5):
        env = np.minimum(gain, db(ceiling)/np.maximum(peaks, 1e-8))
        for j in range(2):
            env = uniform_filter1d(env, secs(.003)+1)
        y = x * env[:, None]
        loudness, peak, lra = measure(y)
        if abs(loudness+14) < .05 and peak <= -2.4:
            return y
        gain *= db(-14-loudness)
        ceiling -= max(0, peak+2.5)
    raise ValueError((loudness, peak, lra))


def main():
    x = load(SOURCE)
    assert SR == 48000 and x.shape == (1266750, 2)
    voice, effects = dialogue(x), foley()
    print('Input LUFS, dBTP, LRA', measure(x))
    print('Cues', len(CUES), 'dialogue over foley in dB', round(rms_db(voice)-rms_db(effects), 2))
    OUT.parent.mkdir(exist_ok=True)
    write_wav(OUT, master(voice + effects))
    rate, printed = wavfile.read(OUT)
    assert rate == SR and printed.shape == (N, 2)
    print('Output LUFS, dBTP, LRA', measure(printed / 32768))


if __name__ == '__main__':
    main()
