"""Build Balete Drive captions from the three manually marked performances.

Run from the repo with Python + numpy, FFmpeg and ffprobe. Source times in
Narration/balete-drive/alignment.tsv are relative to each original recording.
Use decoded samples for edit offsets, not MP3 container durations with padding.
"""
import csv
import json
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[3]
AUDIO = REPO / 'Narration' / ROOT.name
DATA = ROOT / 'data'
FPS = 30


def duration(mp3):
    pcm = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(mp3),
                                   '-ac', '1', '-ar', '44100', '-f', 's16le', '-'])
    return len(pcm) / (2 * 44100)


def save(path, obj):
    path.write_text(json.dumps(obj, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')


def read_marks():
    with (AUDIO / 'alignment.tsv').open(encoding='utf-8') as f:
        reader = csv.reader(f, delimiter='\t', quoting=csv.QUOTE_NONE)
        next(reader)
        rows = [(int(p), [*map(int, starts.split()), int(end)], text.split())
                for p, starts, end, text in reader]
    script = (ROOT / 'script.txt').read_text(encoding='utf-8').split()
    assert [w for _, _, tokens in rows for w in tokens if w != '|'] == script
    return rows


def timeline(rows, part1, cut):
    offsets = {1: 0.0, 2: part1, 3: part1 + cut}
    words, phrases, groups = [], [], []
    for part, marks, tokens in rows:
        if part == 2 and marks[0] >= cut * 1000:
            continue
        times = [round(offsets[part] + t / 1000, 3) for t in marks]
        assert all(s < e for s, e in zip(times, times[1:]))
        phrases.append(dict(text=' '.join(w for w in tokens if w != '|'),
                            part=part, s=times[0], e=times[-1]))
        idx = 0
        for token in tokens:
            if token == '|':
                groups.append((len(words), []))
                continue
            groups[-1][1].append(token)
            if token != '—':
                words.append(dict(w=token, s=times[idx], e=times[idx + 1]))
                idx += 1
        assert idx == len(times) - 1
    return words, phrases, groups


def refine(mp3, words, meta):
    # The shared tool assumes coarse syllable estimates. Here every onset has
    # been auditioned, so reject distant valleys (often the next syllable).
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp) / 'data'
        folder.mkdir()
        save(folder / 'words.json', words)
        save(folder / 'phrases.json', meta)
        subprocess.run([sys.executable, str(REPO / 'tools/refine-captions.py'),
                        tmp, str(mp3)], check=True)
        aligned = json.loads((folder / 'words-refined.json').read_text())
    result = [dict(w) for w in words]
    for i in range(1, len(words)):
        t = aligned[i]['s']
        if words[i-1]['e'] != words[i]['s'] or abs(t - words[i]['s']) > 1/FPS:
            continue
        if t - result[i-1]['s'] >= .1 and words[i]['e'] - t >= .1:
            result[i-1]['e'] = result[i]['s'] = t
    print('Adjusted onsets within one frame:', sum(a['s'] != b['s'] for a,b in zip(words, result)))
    return result


def timestamp(t):
    h, ms = divmod(round(t * 1000), 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'


def readable(groups, words, duration):
    cues = []
    for i, (first, tokens) in enumerate(groups):
        after = groups[i+1][0] if i+1 < len(groups) else len(words)
        start = words[first]['s']
        limit = words[after]['s'] if after < len(words) else duration
        end = min(limit, words[after-1]['e'] + .16)
        assert .8 <= end - start + 1e-6 and after - first <= 7, tokens
        text = ' '.join(tokens)
        assert len(text) <= 42, text
        cues.append(f'{i+1}\n{timestamp(start)} --> {timestamp(end)}\n{text}\n')
    return '\n'.join(cues)


# Keep the storyboard's ivory text, gold accents, dark stroke and safe zone.
HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Word,Lilita One,108,&H00F4FCFF,&H00F4FCFF,&H00170905,&H70190703,0,0,0,0,100,100,0,0,1,9,4,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ACCENTS = {'naka-puti', 'nakayuko', 'bente-siyete', 'lock', 'pumindot', 'bumigat',
           'tumakbo', 'metro', 'poste', 'belo', 'mata', 'daliri', 'lace'}


def ass_time(frame):
    # libass evaluates each frame's PTS at ms precision. Stamp the cue just
    # before that frame (still strictly after the preceding frame).
    mins, cs = divmod(max(0, (frame * 100 - 1) // FPS), 6000)
    return f'0:{mins:02}:{cs//100:02}.{cs%100:02}'


def one_word(words, duration):
    lines = [HEADER]
    starts = [round(w['s'] * FPS) for w in words] + [int(duration * FPS)]
    for i, word in enumerate(words):
        start, limit = starts[i:i+2]
        end = min(limit, round(word['e'] * FPS) + 3)
        if limit - end <= 3 and i+1 < len(words):
            end = limit
        assert end - start >= 3, word
        label = word['w']
        gold = r'\1c&H85CEFF&' if label.lower().strip('.,:…') in ACCENTS else ''
        tags = r'{\pos(540,1680)\fscx90\fscy90\t(0,60,\fscx100\fscy100)' + gold + '}'
        lines.append(f'Dialogue: 0,{ass_time(start)},{ass_time(end)},Word,,0,0,0,,{tags}{label}\n')
    return ''.join(lines)


def main():
    DATA.mkdir(exist_ok=True)
    marks = read_marks()
    first = duration(AUDIO / 'part1-raw.mp3')
    third = duration(AUDIO / 'part3-raw.mp3')
    for stem, cut in [('combined-corrected', 24.32), ('combined-raw', 21.12)]:
        mp3 = AUDIO / (stem + '.mp3')
        length = duration(mp3)
        assert abs(length - (first + cut + third)) < .001
        words, phrases, groups = timeline(marks, first, cut)
        meta = dict(audio=mp3.name, duration=round(length, 6), frames30=round(length * FPS),
                    source='Manually marked audio, local waveform refinement',
                    segments=[[p['s'], p['e']] for p in phrases], phrases=phrases)
        final = refine(mp3, words, meta)
        assert all(0 <= w['s'] < w['e'] <= length for w in final)
        assert all(w['e'] <= v['s'] for w, v in zip(final, final[1:]))
        srt = readable(groups, final, length)
        ass = one_word(final, length)
        if stem == 'combined-corrected':
            save(DATA / 'phrases.json', meta)
            save(DATA / 'words.json', words)
            save(DATA / 'words-refined.json', final)
            (DATA / 'captions.ass').write_text(ass, encoding='utf-8')
        else:
            save(DATA / 'combined-raw.words.json', final)
            (DATA / 'combined-raw.ass').write_text(ass, encoding='utf-8')
        (AUDIO / (stem + '.srt')).write_text(srt, encoding='utf-8')
        print(f'{mp3.name}: {length:.3f}s, {len(final)} words, {len(groups)} readable cues')


if __name__ == '__main__':
    main()
