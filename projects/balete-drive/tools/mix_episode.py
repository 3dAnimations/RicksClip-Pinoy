"""UL-001 soundtrack. From the repo, run this with Python, NumPy, SciPy and FFmpeg.

The edit clock is the decoded combined-corrected MP3, padded only at the end
to the next video frame. Keep the ambient track and dialogue at native speed.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter1d, maximum_filter1d

PROJECT = Path(__file__).resolve().parents[1]
REPO = PROJECT.parents[3]
DATA = PROJECT / 'data'
sys.dont_write_bytecode = True
sys.path.insert(0, str(REPO / 'studio/audio'))
import hydra_sfx as fx
from dsp import SR, as_stereo, bp, db, expdec, fade, hp, lp, noise, rms_db, secs, sine, stereo, t_axis, write_wav

META = json.loads((DATA / 'phrases.json').read_text())
WORDS = json.loads((DATA / 'words-refined.json').read_text())
PACK = REPO / 'Sounds/philippine-horror-sfx'
BED = REPO / 'Music/ominous_horror_story_ambient.mp3'
N = round(META['frames30'] * SR / 30)
assert (SR, META['audio'], META['frames30']) == (48000, 'combined-corrected.mp3', 3708)
T = np.arange(N, dtype=np.float32) / SR


def mark(index, expected):
    word = WORDS[index]
    if word['w'].strip('.,:;"…').casefold() != expected.casefold():
        raise ValueError(f'Check timing #{index} in the revised script: {word}')
    return word['s']


def audio(path, channels=2):
    buf = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                   '-ar', str(SR), '-ac', str(channels), '-f', 'f32le', '-'])
    return np.frombuffer(buf, '<f4').reshape(-1, channels)


def pack(number):
    path, = PACK.glob(f'{number:02d}_*.mp3')
    return audio(path)


def loop(x, overlap):
    """Crossfade the original, full stereo source with its incoming copy."""
    k = secs(overlap)
    assert len(x) > 2*k
    angle = np.linspace(0, np.pi/2, k, dtype=np.float32)[:, None]
    y = np.zeros((N+k, 2), np.float32)
    for i in range(0, N, len(x)-k):
        size = min(len(x), len(y)-i)
        if i:
            y[i:i+k] *= np.cos(angle)
            y[i:i+k] += x[:k] * np.sin(angle)
        skip = k if i else 0
        y[i+skip:i+size] = x[skip:size]
    return y[:N]


def curve(points):
    times, values = zip(*points)
    return np.interp(T, times, values).astype(np.float32)


def dialogue():
    voice = audio(REPO/'Narration'/PROJECT.name/META['audio'], 1)[:, 0]
    assert abs(len(voice) - secs(META['duration'])) < 3
    voice = hp(np.pad(voice, (0, N-len(voice))), 65)
    # Ride each phrase across its surrounding pauses. Retain the quieter
    # delivery of the back-seat whisper, while lifting it above the rain.
    levels = []
    for start, end in META['segments']:
        raw = rms_db(voice[secs(start):secs(end)])
        trim = np.clip((-22.8 - raw) * .57, -3, 6.5)
        levels.extend([(start, trim), (end, trim)])
    voice *= db(curve(levels))

    # 10 ms speech activity with short lookahead. This protects the whisper
    # and decays smoothly rather than pumping the score between syllables.
    active = np.zeros(N//480, np.float32)
    for word in WORDS:
        active[round(100*word['s']):round(100*word['e'])] = 1
    activity = gaussian_filter1d(maximum_filter1d(active, 13), 7)
    duck = np.interp(T, np.arange(len(active))*.01, activity).astype(np.float32)
    return voice, duck


def background(duck):
    music = loop(hp(audio(BED), 28), 6.0)
    # A gentle presence notch leaves room for consonants in phone playback.
    music -= .48 * bp(music, 1100, 4300)
    contour = curve([(0, 0), (11, 0), (13.3, 2), (14.6, -2), (16.7, 0),
                     (48, 0), (52.4, 2), (53, -6), (54.5, 0), (65, -2),
                     (71, 1), (75.4, 0), (76.35, -6), (79, 0), (83, -1),
                     (85.8, -13), (87.8, -13), (88.3, 1), (94, 2),
                     (95.25, 2), (95.6, -12), (95.82, -7), (96.4, 1),
                     (102.45, 1), (103.1, -9), (108.8, -8), (111.3, -1),
                     (113.1, 1), (114.5, 2), (116, 0), (123.6, 0)])
    music *= db(-37.6 - rms_db(music) - duck*5.5 + contour)[:, None]
    room = fade(music, .15, .47)
    # Drop the interior air before the whisper and the eye glint. Dawn
    # changes the acoustic space completely until the mirror returns.
    weather = curve([(0, -1), (7.6, 0), (16, -2), (17.3, 2), (29, -1),
                     (36, -3), (52.5, 0), (57.8, 2), (59.3, 6), (62, 1),
                     (68, 0), (75.6, -6), (79, -4), (83.7, -2), (85.8, -15),
                     (87.7, -15), (88.5, 0), (93.3, -4), (95.4, -15),
                     (96.4, 0), (102.6, 4), (103.2, -55), (115, -55),
                     (116.9, -3), (123.6, 0)]) - duck*2.3
    for layer, overlap, target in [
            (lp(fx.rainroof(dur=13.8, seed=162), 5200), 1.1, -42.0),
            (hp(pack(1), 50), 2.0, -47.0)]:
        room += loop(layer, overlap) * db(target - rms_db(layer) + weather)[:, None]
    return fade(room, .04, .15), round(rms_db(music), 2)


def vehicle(dur, seed, rev=False):
    """Low taxi idle with engine harmonics, intake hiss and a gear change."""
    n = secs(dur)
    t = t_axis(n)
    rate = (np.interp(t/dur, [0, .32, .38, .76, 1], [39, 101, 71, 118, 70])
            if rev else 35 + 1.7*np.sin(t*2.1) + .32*np.sin(t*6.9))
    motor = sine(rate, n)*.4 + sine(rate*2, n)*.29 + sine(rate*4, n)*.16
    motor *= 1 + .12*sine(rate*.5, n)
    return stereo(motor + bp(noise(n, seed, 'pink'), 65, 820)*.28, width=.18)


def wiper(seed):
    n = secs(.5)
    t = t_axis(n)
    # Rubber reversal, swish across wet glass, short squeak.
    squeegee = sine(410 - 340*t + 50*np.sin(t*72), n) * expdec(n, .055)
    brush = bp(noise(n, seed), 200, 2350) * fx.bell_env(n, .85)
    return .11*squeegee + brush + fx.thump(n, 190, 85, .037, .14, seed)*.42


def tire_spray():
    n = secs(1.7)
    t = t_axis(n)
    slip = sine(910 - 275*t + np.sin(t*34)*42, n) * expdec(n, .54)
    return stereo((bp(noise(n, 105), 480, 5800) + slip*.42)*fx.bell_env(n, .6), width=.6)


def effects(voice):
    bus = np.zeros((N, 2), np.float32)
    log = []

    def add(t, name, clip, level, pan=0., attack=.001, tail=.04):
        # Match short effects by peak 50ms energy instead of their long
        # reverb tails. Keep stereo images intact while shifting balance.
        start = secs(t)
        src = as_stereo(clip)[:N-start]
        assert 0 <= start < N and len(src)
        y = fade(src, attack, min(tail, len(src)/SR))
        y *= np.sqrt([1-pan, 1+pan])
        energy = np.mean(y*y, axis=1)
        window = np.add.reduceat(energy, np.arange(0, len(y), 2400)) / 2400
        peak = float(np.max(window))
        assert peak > 1e-12, name
        y *= min(db(level)/np.sqrt(peak), db(-10)/np.max(np.abs(y)))
        bus[start:start+len(y)] += y
        log.append(dict(t=round(t, 3), frame=round(t*30), name=name,
                        duration=round(len(y)/SR, 3), rms=round(rms_db(y), 1)))

    impact, ticks, swell, thunder = pack(6), pack(10), pack(9), pack(8)
    add(.25, 'distant motorbike', lp(fx.tricycle(dur=2.5), 1500), -38, -.38, .22, .32)
    add(3.15, 'map approach', fx.subdrop(dur=1.6), -33)
    add(5.35, 'map focus', fx.reverse(dur=1.4, pitch=.55), -36, .12)
    add(mark(16, 'Quezon'), 'map pin', fx.glass_tap(pitch=.48), -32)
    add(7.78, 'through cloud', fx.thud(pitch=.83), -31)
    for i, look in enumerate([mark(34, 'mirror'), mark(297, 'mirror')]):
        add(look-1.42, 'mirror intake', fx.reverse(dur=1.42, pitch=.47), -34, -.2)
        add(look, 'mirror sting', impact[:secs(1.75)], -29, .10, .002, .28)
        add(look, 'mirror glint', fx.glass_tap(pitch=.68), -36, -.15)
    add(14.62, 'behind the seat', pack(5)[:secs(2.26)], -40, .46, .24, .55)
    add(13., 'storm approaching', thunder[:secs(8)], -34, -.32, .45, 1.3)
    for idx, label in [(41, '11:55 PM'), (135, '12:14 AM'), (172, '12:27 AM'),
                       (206, '12:43 AM'), (247, '5:08 AM')]:
        add(WORDS[idx]['s'], 'clock '+label, ticks[secs(.298):secs(1.74)], -35, -.24)
    add(19.65, 'taxi passing', lp(fx.flyby(dur=3.1, pitch=.38), 950), -36, .24, .45, .6)
    add(24.3, 'mansion hinge', pack(2)[:secs(4.88)], -40, -.43, .65, 1.)
    add(mark(68, 'kumikislap'), 'sconce sparks', fx.static(dur=.19), -41, .42)
    add(28.73, 'veil under the tree', swell, -35, -.24, .5, .6)
    for i, idx in enumerate([90, 99, 112]):
        t = WORDS[idx]['s']
        add(t-.5, 'rule lead', fx.reverse(dur=.50, pitch=.72), -39)
        add(t, 'rule '+str(i+1), fx.thud(pitch=1.04-.1*i), -30)
    add(41.81, 'unseen passenger', fx.door_shut(pitch=.82), -32, .29)
    add(48.80, 'abandoned cab', thunder[secs(2):secs(7)], -34, .30, .36, .95)
    add(mark(130, 'gate'), 'gate rattle', impact[:secs(1.15)], -34, -.27, .001, .35)

    add(54.40, 'cab door', fx.door_shut(pitch=.95), -28, -.31)
    add(54.45, 'engine idle', vehicle(30.7, 12), -40, .0, .68, 1.95)
    for i in range(5):
        add(mark(147, 'wiper') + (i-3)*.68, 'wiper reversal', wiper(137+i),
            -32 if i == 3 else -36, .37*(-1)**i)
    add(61.83, 'passing the shed', fx.splash(pitch=.77), -35, -.48)
    add(61.9, 'waiting passenger', swell, -37, .29, .4, 1.0)
    add(70.2, 'air vent', lp(fx.hiss(dur=1.12, pitch=.55), 4700), -35, -.30)
    add(mark(167, 'dumilim'), 'rear window', fx.subdrop(dur=1.48, pitch=.94), -32)
    add(73.9, 'rear latch tension', pack(2)[secs(.48):secs(2.84)], -39, .42, .2, .22)

    for idx, side in [(176, .4), (235, -.3)]:
        t = mark(idx, 'lock')
        add(t, 'central lock', fx.click(pitch=.72), -29, side, 0)
        add(t+.012, 'latch thump', fx.door_shut(pitch=1.22), -28, side)
        add(t+.032, 'lock resonance', impact[:secs(.8)], -35, side, .001, .18)
    add(mark(182, 'Bumigat'), 'suspension drops', fx.thud(dur=.94, pitch=.78), -27)
    add(78.98, 'seat spring', pack(2)[secs(1.3):secs(2.45)], -39, .27, .05, .25)
    meter = mark(185, 'Tumakbo')
    for j, at in enumerate([meter, meter+.36, meter+.70, mark(189, 'metro')]):
        add(at, 'meter tick', fx.click(pitch=.85, seed=38+j), -32, .33, 0)
    add(mark(189, 'metro'), 'fare display', fx.beep(dur=.106, pitch=1.56), -36, .33)

    # Take one low double pulse from the supplied recording. Compress only
    # the distance between beats, leaving the attack and pitch unchanged.
    pulse = pack(4)[secs(.397):secs(.97)]
    beat = 76.94
    while beat < 95.4:
        power = np.interp(beat, [76, 82, 85, 88, 91, 95], [-35, -30, -43, -43, -32, -29])
        add(beat, 'heartbeat', pulse, power, .05, .003, .066)
        beat += np.interp(beat, [76, 83, 88, 95], [.92, .72, .69, .49])
    whisper = mark(202, 'Kuya')
    add(84.32, 'breath at neck', pack(5)[secs(3.15):secs(6.86)], -42, .52, .62, .66)
    echo = voice[secs(whisper):secs(87.84)]
    echo = fx.reverb(stereo(np.pad(bp(echo, 470, 3550), (0, secs(.64)))), 1.05, .86)
    add(whisper+.092, 'whisper reflection', echo, -42, -.54, .03, .25)

    lamp = mark(209, 'Kumislap')
    for i, at in enumerate([lamp, lamp+.15, mark(211, 'ilaw')]):
        add(at, 'streetlight short', fx.static(dur=.09, seed=49+i), -35, .3*(-1)**i)
    glint = mark(226, 'mata')
    add(glint-7.65, 'mirror tension', pack(7)[:secs(7.37)], -31, 0, .36, .17)
    add(mark(223, 'belo'), 'veil moves', fx.cloth(dur=.57, pitch=.75), -37, -.35)
    add(glint, 'eyes open', impact[:secs(2.0)], -27, 0, .001, .55)
    add(glint, 'glass resonance', fx.glass_tap(pitch=.68), -33, -.15)
    add(glint+.03, 'body resonance', fx.subdrop(dur=1.6, pitch=1.19), -32)
    add(mark(239, 'ang'), 'steering grip', fx.cloth(dur=.36, pitch=.51), -36, .23)
    add(100.67, 'acceleration', vehicle(2.49, 32, True), -29, 0, .08, .43)
    add(100.74, 'tire spray', tire_spray(), -33, -.23, .02, .29)
    add(100.34, 'last thunder', thunder[secs(2):secs(4.87)], -33, .38, .25, .55)

    add(103.01, 'dawn birds', fx.morning(dur=7.98, seed=73, pitch=.85), -44, .18, .64, 1.)
    add(103.1, 'gas station hum', vehicle(4.5, 61), -45, -.28, .66, .7)
    add(mark(257, 'Walang'), 'flashlight switch', fx.click(pitch=.80), -34, -.25, 0)
    add(mark(265, 'salamin'), 'wipe glass', fx.cloth(dur=.96, pitch=.48), -39, .3)
    add(mark(268, 'bakat'), 'handprint', fx.plop(pitch=.64), -33, .21)
    add(109.0, 'stain on glass', swell, -38, -.15, .32, .62)
    add(mark(277, 'lace'), 'lace glint', fx.glass_tap(pitch=.68), -37, -.20)
    add(116.5, 'warning reprise', pack(5)[:secs(5.1)], -43, .34, .72, .85)
    return bus, sorted(log, key=lambda item: item['t'])


def meter(x):
    # Measure 4x true peak and integrated programme loudness on actual PCM.
    stats = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le',
                            '-ac', '2', '-ar', str(SR), '-i', 'pipe:0',
                            '-af', 'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'],
                           input=x.astype('<f4', copy=False).tobytes(),
                           capture_output=True, check=True).stderr.decode()
    summary = stats.split('Summary:')[-1]
    return {k: float(re.search(rf'{name}:\s+([-\d.]+)', summary)[1])
            for name, k in [('I', 'LUFS'), ('Peak', 'dBTP'), ('LRA', 'LRA')]}


def master(mix):
    # Short stereo-linked lookahead limiter. Maxima are held before and
    # after the transient so the smoothed reduction covers its full attack.
    peak = np.abs(mix).reshape(-1, 48*2).max(axis=1)
    max_db = 20*np.log10(maximum_filter1d(peak, 25, origin=-5) + 1e-8)
    gain = -14 - meter(mix)['LUFS']
    ceiling = -2.1
    for _ in range(8):
        reduce = gaussian_filter1d(np.maximum(max_db+gain-ceiling, 0), 2.3, truncate=3)
        gain_curve = np.interp(T, np.arange(len(peak))*.001, db(gain-reduce))
        y = mix * gain_curve.astype(np.float32)[:, None]
        stats = meter(y)
        if stats['LUFS'] == -14 and stats['dBTP'] <= -1.6:
            return y
        gain += 1.28 * (-14 - stats['LUFS'])
        ceiling -= max(0, stats['dBTP'] + 1.8)
    raise ValueError(f'Check mix headroom {stats}')


def main():
    voice, duck = dialogue()
    room, music_level = background(duck)
    fx_bus, cues = effects(voice)
    sound = room + fx_bus
    # Measure voice separation across the full reading and the delicate line.
    margins = {}
    for label, a, b in [('full', 0, N), ('whisper', secs(86.259), secs(87.78)),
                        ('eyes', secs(95.699), secs(96.76))]:
        margins[label] = round(rms_db(voice[a:b]) - rms_db(sound[a:b]), 2)
    margins['music_only'] = round(rms_db(voice) - music_level, 2)
    if min(margins.values()) < 6:
        raise ValueError(f'Recheck balance {margins}')
    mixed = master(fade(sound + voice[:, None], .012, .066))
    out = PROJECT / 'renders' / 'voiced-mix.wav'
    out.parent.mkdir(exist_ok=True)
    write_wav(out, mixed)
    pcm = audio(out)
    assert pcm.shape == (N, 2) and np.isfinite(pcm).all()
    final = meter(pcm)
    assert abs(final['LUFS']+14) <= .2 and final['dBTP'] <= -1.5
    report = dict(voice=META['audio'], words=len(WORDS), sampleRate=SR, channels=2,
                  duration=N/SR, frames30=META['frames30'], music=BED.name,
                  musicLoopCrossfade=[84, 90], loudness=final,
                  dialogueOverBedsDbBeforeMastering=margins, cueCount=len(cues))
    print(out, report)
    (DATA/'audio-cues.json').write_text(json.dumps(dict(**report, cues=cues), indent=2) + '\n')


if __name__ == '__main__':
    main()
