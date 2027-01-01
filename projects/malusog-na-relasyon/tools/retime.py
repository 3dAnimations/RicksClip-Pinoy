"""Build lines.json + est->real anchors from timing.py output (phrases.json/words.json).
Script lines are matched to phrases by cumulative word count (phrases are in script order).
Segment anchors (estimated-story-seconds -> real voice seconds) come from the 23 script lines:
S1 0-10.4 | S2 10.4-28.5 | S3 28.5-53.5 | kusina 53.5-60 | movie 60-66.2 | walk 66.2-71.5 | bench 71.5-104.6
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
script = [l.strip() for l in open(os.path.join(ROOT, "script.txt")) if l.strip()]
ph = json.load(open(os.path.join(ROOT, "data", "phrases.json")))
words = json.load(open(os.path.join(ROOT, "data", "words.json")))
phrases = ph["phrases"]
# assign phrases to lines by word counts
lines, pi, wc = [], 0, 0
for li, text in enumerate(script):
    need = len(text.split()); got = 0; start = phrases[pi]["s"]
    while got < need and pi < len(phrases):
        n = len(phrases[pi]["text"].split()); got += n; end = phrases[pi]["e"]; pi += 1
    assert got == need, f"line {li+1} word mismatch: script {need} phrases {got}"
    lines.append({"i": li, "text": text, "start": start, "end": end})
json.dump({"duration": ph["duration"], "lines": lines}, open(os.path.join(ROOT, "data", "lines.json"), "w"), indent=1, ensure_ascii=False)
def L(n): return lines[n - 1]  # 1-based script line
anchors = [
    [0.0, L(1)["start"]],
    [10.4, L(5)["start"]],
    [28.5, L(8)["start"]],
    [53.5, L(12)["start"]],
    [60.0, L(14)["start"]],
    [66.2, L(15)["start"]],
    [71.5, L(16)["start"]],
    [104.6, ph["duration"]],
]
json.dump(anchors, open(os.path.join(ROOT, "data", "anchors.json"), "w"), indent=1)
print("anchors (est -> real):")
for a, b in anchors: print(f"  {a:6.1f} -> {b:7.2f}")
print("words:", len(words), "first:", words[0], "last:", words[-1])
