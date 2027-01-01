"""Full two-layer horror SFX + ambient music bed + Kuya Pedro narration mix for Balete ng Baclayon.

Layers:
  0. Archived Kuya Pedro Penduko single-take MP3 (114.91s, untouched pace/voice)
  1. Music/ominous_horror_story_ambient.mp3 (90.04s equal-power crossfade-looped to 116.0s,
     ducked ~20 dB under voice, vocal-pocket EQ cut, drops hard on dead-silence scare beats)
  2. Custom Sounds/philippine-horror-sfx/ (all 10 MP3s placed cleanly on exact aligned cues)
  3. Hydra procedural Pinoy ambience & foley (kuliglig night crickets, dog bark, TMX tricycle
     two-stroke putter, failed ignition clicks, barefoot grass steps, dawn church bell + rooster,
     muffled eerie bamboo/flute encanto motif echoing from inside the balete roots)

Output:
  renders/voiced-mix.wav  (48 kHz stereo PCM, 116.0s, normalized to -14.0 LUFS, true peak <= -1.0 dBTP)
  renders/mix-report.json (cue log + measured loudness)
"""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfiltfilt

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[3]
OUT = ROOT / 'renders'
OUT.mkdir(parents=True, exist_ok=True)
sys.dont_write_bytecode = True
sys.path.insert(0, str(REPO / 'studio/audio'))
import dsp
import hydra_sfx as fx

SR = 48000
DUR = 116.0  # 114.91s Kuya Pedro take + 1.09s looping balete sting tail (<=150s cap!)
N = int(round(DUR * SR))

VOICE_PATH = REPO / 'Narration/balete-baclayon/ElevenLabs_2026-12-30_KuyaPedro-original.mp3'
MUSIC_PATH = REPO / 'Music/ominous_horror_story_ambient.mp3'
SFX_DIR = REPO / 'Sounds/philippine-horror-sfx'
WORDS = json.loads((ROOT / 'data/words-refined.json').read_text(encoding='utf-8'))


def load_audio(path, channels=2):
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(path),
        '-ac', str(channels), '-ar', str(SR), '-f', 'f32le', '-',
    ])
    arr = np.frombuffer(raw, dtype='<f4')
    return arr.reshape(-1, channels).copy() if channels > 1 else arr.copy()


def to_stereo(x, pan=0.0):
    if x.ndim == 2:
        if x.shape[1] == 2:
            return x.astype(np.float32)
        mono = x.mean(axis=1)
    else:
        mono = x
    ang = (np.clip(pan, -1.0, 1.0) + 1.0) * (np.pi / 4.0)
    return np.stack([mono * np.cos(ang), mono * np.sin(ang)], axis=1).astype(np.float32)


def resample_pitch(x, ratio):
    """Simple linear pitch/speed resample (<1 = deeper/slower, >1 = higher/faster)."""
    n_out = max(1, int(round(len(x) / ratio)))
    idx = np.linspace(0, len(x) - 1, n_out)
    if x.ndim == 1:
        return np.interp(idx, np.arange(len(x)), x).astype(np.float32)
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], axis=1).astype(np.float32)


def fade(x, fin=0.02, fout=0.05):
    y = x.copy()
    li = min(len(y), int(round(fin * SR)))
    lo = min(len(y), int(round(fout * SR)))
    if li > 1:
        w = np.linspace(0, 1, li, dtype=np.float32)
        y[:li] *= w[:, None] if y.ndim == 2 else w
    if lo > 1:
        w = np.linspace(1, 0, lo, dtype=np.float32)
        y[-lo:] *= w[:, None] if y.ndim == 2 else w
    return y


def norm_peak(x, target_db=-1.0):
    pk = float(np.max(np.abs(x)))
    if pk < 1e-8:
        return x
    return (x * (10 ** (target_db / 20.0) / pk)).astype(np.float32)


def db_lin(db):
    return float(10 ** (db / 20.0))


def lowpass(x, hz, order=3):
    sos = butter(order, min(hz, SR * 0.48), btype='low', fs=SR, output='sos')
    return sosfiltfilt(sos, x, axis=0).astype(np.float32)


def highpass(x, hz, order=2):
    sos = butter(order, max(20.0, hz), btype='high', fs=SR, output='sos')
    return sosfiltfilt(sos, x, axis=0).astype(np.float32)


def bandpass(x, lo, hi, order=2):
    sos = butter(order, [max(20.0, lo), min(hi, SR * 0.48)], btype='band', fs=SR, output='sos')
    return sosfiltfilt(sos, x, axis=0).astype(np.float32)


def crossfade_loop(src, total_n, xfade_s=5.0):
    L = min(int(xfade_s * SR), len(src) // 3)
    hop = max(1, len(src) - L)
    out = np.zeros((total_n + L, 2), np.float32)
    acc = np.zeros((total_n + L, 1), np.float32)
    pos = 0
    while pos < total_n:
        seg = src[:min(len(src), total_n - pos + L)]
        w = np.ones(len(seg), np.float32)
        if pos > 0:
            w[:L] = np.sin(0.5 * np.pi * np.linspace(0, 1, L))
        if pos + len(seg) < total_n + L:
            w[-L:] = np.cos(0.5 * np.pi * np.linspace(0, 1, L))
        out[pos:pos + len(seg)] += seg * w[:, None]
        acc[pos:pos + len(seg)] += w[:, None]
        pos += hop
    return (out / np.maximum(acc, 1e-6))[:total_n].astype(np.float32)


def place(bus, clip, at_s, gain_db=0.0, pan=0.0, dur=None, fin=0.02, fout=0.08, log=None, label=''):
    st = to_stereo(clip, pan=pan)
    if dur is not None:
        st = st[:min(len(st), int(round(dur * SR)))]
    st = fade(norm_peak(st, -2.0), fin, fout) * db_lin(gain_db)
    i0 = int(round(at_s * SR))
    if i0 >= N:
        return
    i1 = min(N, i0 + len(st))
    if i1 > i0:
        bus[i0:i1] += st[:i1 - i0]
        if log is not None and label:
            log.append({'t': round(at_s, 2), 'label': label, 'gainDb': gain_db, 'dur': round((i1 - i0) / SR, 2)})


def encanto_music_motif(dur=3.4, seed=7):
    """Eerie muffled distant Filipino folk/bamboo-chime melody emanating from inside the balete roots."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)
    # Minor pentatonic haunting notes (D minor / Phrygian flavor, slightly detuned!)
    freqs = [293.66, 311.13, 261.63, 220.00, 293.66, 349.23, 311.13]
    sig = np.zeros(n, np.float32)
    step = dur / len(freqs)
    for idx, f0 in enumerate(freqs):
        t0 = idx * step + float(rng.uniform(-0.04, 0.04))
        i0 = max(0, int(t0 * SR))
        ln = min(n - i0, int(1.1 * SR))
        if ln <= 10:
            continue
        tt = np.arange(ln, dtype=np.float32) / SR
        det = 1.0 + 0.006 * np.sin(2 * np.pi * 4.2 * tt + idx)
        tone = (
            0.55 * np.sin(2 * np.pi * f0 * det * tt)
            + 0.25 * np.sin(2 * np.pi * f0 * 2.01 * det * tt) * np.exp(-tt * 2.4)
            + 0.14 * np.sin(2 * np.pi * f0 * 3.0 * tt) * np.exp(-tt * 4.0)
        )
        env = np.minimum(1.0, tt / 0.06) * np.exp(-tt * 2.0)
        sig[i0:i0 + ln] += (tone * env).astype(np.float32)
    # Muffled wooden-hollow cavity filter (feels heard *through* thick roots!)
    sig = bandpass(sig, 220, 1450, order=3)
    # Gentle eerie stereo echo tail
    delay = int(0.28 * SR)
    L = sig.copy()
    R = np.zeros_like(sig)
    R[delay:] = sig[:-delay] * 0.68
    R[:delay] = sig[:delay] * 0.25
    return fade(np.stack([L, R], axis=1), 0.18, 0.55)


def hydra_clip(fn_name, **kw):
    """Call hydra_sfx preset safely and resample to 48 kHz stereo."""
    raw = fx.make(fn_name, **kw) if hasattr(fx, 'make') else getattr(fx, fn_name)(**kw)
    if raw.ndim == 1:
        raw = np.stack([raw, raw], axis=1)
    # hydra_sfx uses 44100 Hz (dsp.SR) — convert cleanly to 48 kHz
    if fx.SR != SR:
        raw = resample_pitch(raw, fx.SR / SR)
    return raw.astype(np.float32)


def main():
    cues = []

    # --- 0. VOICE (Kuya Pedro single-take MP3, untouched pace!) ---
    voice_mono = load_audio(VOICE_PATH, channels=1)
    voice_mono = highpass(voice_mono, 80.0, order=2)
    # Subtle soft compression on voice for crisp clarity above horror atmosphere
    rms = np.sqrt(gaussian_filter1d(voice_mono ** 2, SR * 0.04) + 1e-10)
    gain_c = np.where(rms > 0.055, (0.055 / rms) ** 0.35, 1.0).astype(np.float32)
    voice_mono = norm_peak(voice_mono * gain_c, -1.5)
    voice_bus = np.zeros((N, 2), np.float32)
    vl = min(N, len(voice_mono))
    voice_bus[:vl, 0] = voice_mono[:vl]
    voice_bus[:vl, 1] = voice_mono[:vl]

    # Voice activity mask for gentle music ducking (~0.35s smooth release)
    active = (np.abs(voice_mono[:vl]) > 0.015).astype(np.float32)
    active_pad = np.zeros(N, np.float32)
    active_pad[:vl] = active
    duck = gaussian_filter1d(active_pad, SR * 0.22)
    duck = np.clip(duck * 2.4, 0.0, 1.0)

    # --- 1. MUSIC BED (ominous_horror_story_ambient.mp3 crossfade-looped!) ---
    music_src = load_audio(MUSIC_PATH, channels=2)
    music_bus = crossfade_loop(music_src, N, xfade_s=5.0)
    # Subtle vocal-pocket softening (cut 2.2 kHz presence gently by rolling low-pass + warm balance)
    music_bus = lowpass(music_bus, 3800.0, order=2) * 0.90 + music_bus * 0.10
    # Dynamic automation: ~-20 dB under voice, swells slightly in pauses, drops HARD on silence scare beats!
    env_m = np.full(N, db_lin(-14.5), np.float32) * (1.0 - 0.50 * duck)
    # Gentle drop on "Tumahimik ang kuliglig... aso" (61.8-65.5s)
    def dip(t0, t1, level=0.05):
        i0, i1 = int(t0 * SR), int(t1 * SR)
        env_m[i0:i1] *= level
    dip(61.9, 65.4, 0.14)
    # Dead stop scare cut ("tapos biglang tumahimik", 89.2-90.5s!)
    dip(89.15, 90.55, 0.02)
    # Lift slightly warmer/softer during safe dawn church (98.5-103.5s) before final twist
    env_m[int(98.5 * SR):int(103.2 * SR)] *= 0.55
    env_m = gaussian_filter1d(env_m, SR * 0.08)
    music_bus = fade(music_bus * env_m[:, None], 0.35, 1.2)

    # --- 2. CUSTOM SFX PACK (Sounds/philippine-horror-sfx/) + HYDRA PINAS AMBIENCE ---
    amb_bus = np.zeros((N, 2), np.float32)
    sfx_bus = np.zeros((N, 2), np.float32)

    pack = {p.stem: load_audio(p, channels=2) for p in sorted(SFX_DIR.glob('*.mp3'))}

    # Layer 1A: Haunted night wind loop (mutes softly at dawn church!)
    wind_loop = crossfade_loop(pack['01_haunted_wind'], N, xfade_s=1.8)
    wind_env = np.full(N, db_lin(-22.0), np.float32)
    wind_env[int(61.9 * SR):int(65.3 * SR)] *= 0.25  # eerie calm
    wind_env[int(84.0 * SR):int(89.1 * SR)] *= 2.05  # roots whip with no wind!
    wind_env[int(89.15 * SR):int(90.55 * SR)] *= 0.06  # dead stop
    wind_env[int(98.5 * SR):int(109.8 * SR)] *= 0.22  # dawn calm
    wind_env = gaussian_filter1d(wind_env, SR * 0.12)
    amb_bus += wind_loop * wind_env[:, None]

    # Layer 1B: Hydra Pinoy provincial night crickets (kuliglig) — CUT DEAD on line!
    night_raw = hydra_clip('amb_night', dur=8.0, seed=11) if hasattr(fx, 'amb_night') else None
    if night_raw is None:
        # Fallback via fx.make('night')
        try:
            night_raw = hydra_clip('night', dur=8.0, seed=11)
        except Exception:
            night_raw = hydra_clip('roomtone', dur=8.0, seed=11)
    night_bed = crossfade_loop(night_raw, N, xfade_s=1.0)
    crick_env = np.full(N, db_lin(-24.0), np.float32)
    crick_env[int(61.8 * SR):int(98.5 * SR)] = 0.0  # CRICKETS GO DEAD SILENT at 1:01.8!
    crick_env[int(98.5 * SR):] = 0.0
    crick_env = gaussian_filter1d(crick_env, SR * 0.09)
    amb_bus += night_bed * crick_env[:, None]

    # Layer 1C: Hydra morning birds at 5:14 AM dawn church!
    try:
        morn = hydra_clip('morning', dur=8.0, seed=21)
        place(amb_bus, morn, 98.4, gain_db=-20.0, dur=11.4, fin=0.8, fout=1.0, log=cues, label='hydra_morning_birds')
    except Exception:
        pass

    # Distant village dog bark (silenced before "Tumahimik ang mga aso")
    try:
        bark1 = hydra_clip('bark', pitch=0.88, seed=3)
        bark2 = hydra_clip('bark', pitch=1.18, seed=8)
        place(amb_bus, bark1, 22.8, gain_db=-23.5, pan=-0.55, log=cues, label='dog_bark_1')
        place(amb_bus, bark2, 46.2, gain_db=-24.5, pan=0.60, log=cues, label='dog_bark_2')
    except Exception:
        pass

    # Pinoy Tricycle two-stroke putter (riding shots + dying cough/stall + failed ignition clicks!)
    try:
        trike = hydra_clip('tricycle', dur=3.2, seed=5)
        place(sfx_bus, trike, 5.5, gain_db=-16.0, pan=-0.15, dur=3.2, fin=0.15, fout=0.55, log=cues, label='trike_hook')
        place(sfx_bus, trike, 16.0, gain_db=-20.0, pan=0.1, dur=5.2, fin=0.4, fout=0.8, log=cues, label='trike_road')
        place(sfx_bus, trike, 45.2, gain_db=-19.0, pan=0.0, dur=4.0, fin=0.2, fout=0.6, log=cues, label='trike_rule3')
        # Engine sputter & die at 12:18 AM!
        stall = resample_pitch(trike[:int(2.2 * SR)], 0.72)
        place(sfx_bus, stall, 56.6, gain_db=-13.5, pan=-0.25, dur=2.1, fin=0.05, fout=0.55, log=cues, label='trike_stall')
    except Exception:
        pass

    # Failed ignition key clicks (12:31 AM "Ayaw umandar ng susi")
    try:
        click = hydra_clip('click', seed=4)
        for off in (0.0, 0.36, 0.74, 1.15):
            place(sfx_bus, click, 70.9 + off, gain_db=-14.0, pan=-0.1, log=cues, label='key_click')
    except Exception:
        pass

    # Clock ticks (10_lonely_clock_ticks.mp3) on time markers
    for at, lbl in [(15.9, 'clock_1152'), (55.1, 'clock_1218'), (69.45, 'clock_1231'), (82.2, 'clock_1241')]:
        place(sfx_bus, pack['10_lonely_clock_ticks'], at, gain_db=-17.5, dur=2.4, fin=0.08, fout=0.6, log=cues, label=lbl)

    # Distant Bohol storm thunder rumbles
    place(sfx_bus, pack['08_distant_thunder'], 11.2, gain_db=-20.0, dur=6.0, pan=-0.3, fin=0.3, fout=1.8, log=cues, label='thunder_hook')
    place(sfx_bus, pack['08_distant_thunder'], 32.0, gain_db=-21.0, dur=6.5, pan=0.35, fin=0.4, fout=2.0, log=cues, label='thunder_balete')
    place(sfx_bus, pack['08_distant_thunder'], 83.8, gain_db=-16.0, dur=5.0, pan=-0.2, fin=0.1, fout=1.2, log=cues, label='thunder_roots')

    # Muffled eerie encanto music motif echoing from inside the balete roots!
    place(sfx_bus, encanto_music_motif(2.9, seed=1), 8.6, gain_db=-17.5, pan=0.15, fin=0.25, fout=0.45, log=cues, label='encanto_music_hook')
    place(sfx_bus, encanto_music_motif(3.2, seed=2), 66.0, gain_db=-16.0, pan=0.25, fin=0.25, fout=0.65, log=cues, label='encanto_music_roots')
    # Swells loud right before DEAD STOP scare cut (86.9-89.1s)!
    place(sfx_bus, encanto_music_motif(2.35, seed=3), 86.8, gain_db=-11.5, pan=0.0, fin=0.35, fout=0.05, log=cues, label='encanto_music_swell')
    # Loop seam echo back to opening warning!
    place(sfx_bus, encanto_music_motif(2.6, seed=1), 112.9, gain_db=-17.5, pan=0.15, fin=0.3, fout=0.4, log=cues, label='encanto_music_loop')

    # Suspense risers
    place(sfx_bus, pack['07_suspense_riser'], 70.6, gain_db=-16.5, dur=4.0, fin=0.3, fout=0.12, log=cues, label='riser_reveal')
    place(sfx_bus, pack['07_suspense_riser'], 85.4, gain_db=-13.5, dur=3.7, fin=0.2, fout=0.04, log=cues, label='riser_scare')

    # Ghostly whisper texture under "Jun-Jun..." bulong ng hangin
    place(sfx_bus, pack['05_ghostly_whisper_texture'], 76.6, gain_db=-14.5, dur=3.8, pan=-0.25, fin=0.25, fout=0.8, log=cues, label='whisper_junjun')
    place(sfx_bus, pack['05_ghostly_whisper_texture'], 111.0, gain_db=-19.0, dur=3.6, pan=0.2, fin=0.35, fout=0.8, log=cues, label='whisper_loop')

    # Ghostly swells (Encanto reveal + fresh balete leaf twist!)
    place(sfx_bus, pack['09_ghostly_swell'], 73.8, gain_db=-13.5, dur=3.4, fin=0.15, fout=0.9, log=cues, label='swell_reveal')
    place(sfx_bus, pack['09_ghostly_swell'], 105.7, gain_db=-13.0, dur=4.0, fin=0.2, fout=1.0, log=cues, label='swell_leaf_twist')

    # Creaking root/wood foley (pitch-lowered creaking door!)
    creak_lo = resample_pitch(pack['02_creaking_door'], 0.72)
    place(sfx_bus, creak_lo, 84.1, gain_db=-15.5, dur=3.8, pan=0.3, fin=0.15, fout=0.6, log=cues, label='root_creak')

    # Ominous heartbeat (panic pulse from stalled ignition through barefoot sprint!)
    hb = crossfade_loop(pack['04_ominous_heartbeat'], int(28.5 * SR), xfade_s=0.6)
    place(sfx_bus, hb, 69.5, gain_db=-15.0, dur=28.5, fin=0.8, fout=1.4, log=cues, label='heartbeat_panic')

    # Distant chasing footsteps + Jun-Jun barefoot sprint grass steps
    place(sfx_bus, pack['03_distant_footsteps'], 93.0, gain_db=-12.5, dur=5.2, pan=-0.35, fin=0.15, fout=0.9, log=cues, label='chasing_footsteps')
    try:
        st_l = hydra_clip('step', surface='grass', seed=1)
        st_r = hydra_clip('step', surface='grass', seed=2)
        for i, tt in enumerate(np.arange(92.8, 97.6, 0.27)):
            place(sfx_bus, st_l if i % 2 == 0 else st_r, float(tt), gain_db=-17.5, pan=0.18 if i % 2 else -0.18)
    except Exception:
        pass

    # Metallic horror impacts (dread hook + scare cut + loop hit!)
    place(sfx_bus, pack['06_metallic_horror_impact'], 13.6, gain_db=-14.5, dur=2.6, fin=0.01, fout=0.9, log=cues, label='impact_hook')
    place(sfx_bus, pack['06_metallic_horror_impact'], 90.45, gain_db=-10.0, dur=3.4, fin=0.01, fout=1.2, log=cues, label='impact_scare')
    place(sfx_bus, pack['06_metallic_horror_impact'], 114.65, gain_db=-14.0, dur=1.3, fin=0.01, fout=0.45, log=cues, label='impact_loop')

    # Dawn church bell + distant province rooster at 5:14 AM!
    try:
        bell_low = resample_pitch(hydra_clip('bell', seed=9), 0.42)
        place(sfx_bus, bell_low, 98.4, gain_db=-13.5, dur=4.2, pan=0.0, fin=0.02, fout=1.5, log=cues, label='dawn_church_bell')
        roost = hydra_clip('rooster', seed=4)
        place(sfx_bus, roost, 100.3, gain_db=-23.5, pan=0.55, fin=0.1, fout=0.4, log=cues, label='dawn_rooster')
    except Exception:
        pass

    # --- SUM & NORMALIZE TO -14.0 LUFS / TRUE PEAK <= -1.0 dBTP ---
    raw_mix = voice_bus + music_bus + amb_bus + sfx_bus
    # Gentle safety headroom before ffmpeg loudnorm
    raw_mix = norm_peak(raw_mix, -1.5)
    raw_wav = OUT / 'voiced-mix-raw.wav'
    wavfile.write(raw_wav, SR, np.clip(raw_mix, -1.0, 1.0))

    final_wav = OUT / 'voiced-mix.wav'
    # Two-pass loudnorm measurement for exact -14.0 LUFS / -1.2 dBTP!
    meas = subprocess.run([
        'ffmpeg', '-v', 'info', '-i', str(raw_wav),
        '-af', 'loudnorm=I=-14.0:TP=-1.2:LRA=7.0:print_format=json',
        '-f', 'null', '-',
    ], capture_output=True, text=True, check=True)
    jtxt = meas.stderr[meas.stderr.rfind('{'):meas.stderr.rfind('}') + 1]
    stats = json.loads(jtxt)
    af = (
        f"loudnorm=I=-14.0:TP=-1.2:LRA=7.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true:print_format=summary"
    )
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', str(raw_wav),
        '-af', af, '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s16le', str(final_wav),
    ], check=True)
    raw_wav.unlink(missing_ok=True)

    # Verify final measured loudness
    ver = subprocess.run([
        'ffmpeg', '-v', 'info', '-i', str(final_wav),
        '-af', 'loudnorm=I=-14.0:TP=-1.2:LRA=7.0:print_format=json',
        '-f', 'null', '-',
    ], capture_output=True, text=True, check=True)
    vstats = json.loads(ver.stderr[ver.stderr.rfind('{'):ver.stderr.rfind('}') + 1])

    report = {
        'duration': DUR,
        'sampleRate': SR,
        'channels': 2,
        'voiceWords': len(WORDS),
        'cuesCount': len(cues),
        'loudness': {
            'input_i': vstats['input_i'],
            'input_tp': vstats['input_tp'],
            'input_lra': vstats['input_lra'],
        },
        'cues': cues,
    }
    (OUT / 'mix-report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(f"WROTE {final_wav} | {DUR:.2f}s | I={vstats['input_i']} LUFS | TP={vstats['input_tp']} dBTP | LRA={vstats['input_lra']} | {len(cues)} cues")


if __name__ == '__main__':
    main()
