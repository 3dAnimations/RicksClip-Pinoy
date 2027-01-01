"""Build SRT subtitles from data/words-refined.json (clean 3-5 word natural groups)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORDS = json.loads((ROOT / 'data/words-refined.json').read_text(encoding='utf-8'))
OUT = ROOT / 'renders/readable.srt'
OUT.parent.mkdir(parents=True, exist_ok=True)


def ts(s):
    ms = int(round(max(0.0, s) * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    sec, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{sec:02d},{ms:03d}'


groups = []
buf = []
for w in WORDS:
    tok = w['w'].strip()
    if not tok or tok == '—':
        continue
    if buf and (w['s'] - buf[-1]['e'] > 0.42 or len(buf) >= 5):
        groups.append(buf)
        buf = []
    buf.append(w)
    if tok.endswith(('.', '?', '!', '…', ':')):
        groups.append(buf)
        buf = []
if buf:
    groups.append(buf)

lines = []
for i, g in enumerate(groups, 1):
    start = g[0]['s']
    end = max(g[-1]['e'], start + 0.35)
    if i < len(groups):
        end = min(end, groups[i][0]['s'] - 0.01)
    end = max(end, start + 0.08)
    text = ' '.join(x['w'].strip() for x in g)
    lines.append(f'{i}\n{ts(start)} --> {ts(end)}\n{text}\n')

OUT.write_text('\n'.join(lines), encoding='utf-8')
print(f'WROTE {OUT} ({len(groups)} subtitle groups from {len(WORDS)} words)')
