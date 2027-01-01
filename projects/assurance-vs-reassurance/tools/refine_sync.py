"""Refine word timings in data/words.json against the actual narration waveform.

Scribe is quota-blocked (key1 = 12 credits), and timing.py's silence-align spreads words
inside each phrase syllable-proportionally — accurate at phrase level, drifting inside
long phrases. This script snaps every interior word boundary to the real speech groove:
search a window around the predicted boundary for the envelope valley (closure/pause dip),
then advance to the energy-rise midpoint (next-word onset). Boundaries without a distinct
valley (>=3 dB below both neighbouring peaks) keep their predicted time.

Run: uv run --with numpy --with scipy python3 tools/refine_sync.py
IO:  data/words.json -> data/words-refined.json (+ prints shift diagnostics)
"""
import json, os, subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MP3 = "/home/woopsy/project/AiContent/Narration/assurance-vs-reassurance/ElevenLabs_2026-12-22_KuyaPedro-original.mp3"
SR = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", MP3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
HOP, WIN = 160, 400  # 10ms hop, 25ms window
nfr = (len(x) - WIN) // HOP
rms = np.sqrt(np.convolve(x * x, np.ones(WIN) / WIN, mode="valid")[::HOP][:nfr] + 1e-12)
logE = 20 * np.log10(rms + 1e-7)
# smooth 50ms moving average
ker = np.ones(5) / 5
sm = np.convolve(logE, ker, mode="same")
def t2f(t): return int(round(t * SR / HOP))

phrases = json.load(open(os.path.join(ROOT, "data", "phrases.json")))["phrases"]
words = json.load(open(os.path.join(ROOT, "data", "words.json")))
out = [dict(w) for w in words]
stats = {"snapped": 0, "kept": 0, "shifts": []}

wi = 0
for ph in phrases:
    # words belonging to this phrase (sequential consumption by overlapping [s,e])
    pwords = []
    while wi < len(words) and words[wi]["s"] < ph["e"] - 0.01:
        pwords.append(wi); wi += 1
    if len(pwords) < 2:
        continue
    bounds = [words[i]["s"] for i in pwords[1:]]  # predicted interior boundaries
    newb = []
    for bi, i in enumerate(pwords[1:]):
        b0 = words[i]["s"]
        prev_dur = words[i]["s"] - words[i - 1]["s"] if wi else 0.3
        next_dur = words[i]["e"] - words[i]["s"]
        hw = max(0.12, min(0.35, 0.45 * min(prev_dur, next_dur)))
        lo, hi = t2f(max(ph["s"] + 0.05, b0 - hw)), t2f(min(ph["e"] - 0.05, b0 + hw))
        if hi <= lo + 2:
            newb.append(b0); stats["kept"] += 1; continue
        seg = sm[lo:hi + 1]
        vi = lo + int(np.argmin(seg)); valley = sm[vi]
        left_peak = sm[max(lo, t2f(b0 - hw)):t2f(b0) + 1].max() if t2f(b0) > lo else sm[lo]
        right_peak = sm[t2f(b0):hi + 1].max() if hi > t2f(b0) else sm[hi]
        if valley < left_peak - 3 and valley < right_peak - 3:
            # onset = forward scan to midpoint between valley and following peak
            j = vi
            while j < hi and sm[j] < valley + 0.5 * (right_peak - valley):
                j += 1
            nb = j * HOP / SR
            stats["snapped"] += 1
        else:
            nb = b0; stats["kept"] += 1
        # monotonic + neighbour constraints (original neighbours, 70ms min word)
        lo_bound = (newb[-1] if newb else ph["s"]) + 0.07
        hi_bound = (bounds[bi + 1] - 0.07) if bi + 1 < len(bounds) else ph["e"] - 0.07
        nb = min(max(nb, lo_bound), hi_bound)
        newb.append(round(float(nb), 3))
        stats["shifts"].append(abs(nb - b0))
    for k, i in enumerate(pwords):
        out[i]["s"] = ph["s"] if k == 0 else newb[k - 1]
        out[i]["e"] = ph["e"] if k == len(pwords) - 1 else newb[k]
    for i in pwords:
        out[i]["s"] = round(out[i]["s"], 3); out[i]["e"] = round(out[i]["e"], 3)

for k in range(1, len(out)):
    assert out[k]["s"] >= out[k - 1]["s"], f"non-monotonic at {k}"
    assert out[k]["e"] > out[k]["s"], f"empty word at {k}: {out[k]}"
json.dump(out, open(os.path.join(ROOT, "data", "words-refined.json"), "w", encoding="utf-8"), indent=1)
sh = np.array(stats["shifts"]) if stats["shifts"] else np.array([0.0])
print(f"boundaries snapped={stats['snapped']} kept={stats['kept']} total={len(sh)}")
print(f"shift mean={sh.mean()*1000:.0f}ms median={np.median(sh)*1000:.0f}ms p90={np.percentile(sh,90)*1000:.0f}ms max={sh.max()*1000:.0f}ms")
big = [(round(float(s),3), words[i+1]['w']) for i, s in enumerate(stats["shifts"]) if s > 0.18]
print(f"boundaries shifted >180ms: {len(big)} {big[:12]}")
