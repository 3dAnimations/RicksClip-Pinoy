"""Fix dialogue pause timing on words.json and generate ASS captions for Assurance vs. Reassurance.
- One word at a time, plain bold text, no background box (standing rule)
- Positioned at y=1680 on 1080x1920 (clear below characters, like Malusog na Relasyon)
- White bold text with warm yellow (#FFD43B -> ASS &H003BD4FF) highlights on key words (brief)
- Gentle closing English quote during the 3.5s music tail (95.20 - 98.60s)
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WPATH = os.path.join(ROOT, "data", "words-refined.json")
APATH = os.path.join(ROOT, "data", "captions.ass")

W = json.load(open(WPATH, encoding="utf-8-sig"))

fixed = W

# Sanity check monotonic ordering
for k in range(1, len(fixed)):
    assert fixed[k]["s"] >= fixed[k - 1]["s"], f"Non-monotonic at {k}: {fixed[k-1]} -> {fixed[k]}"

json.dump(fixed, open(WPATH, "w", encoding="utf-8"), indent=1)

KEYWORDS = {
    "josh", "mahal", "assurance", "reassurance", "needy", "pangako", "actions",
    "confidence", "doubts", "grand", "gestures", "regalo", "surprise", "dates",
    "messages", "sapat", "love", "okay", "simple", "malaking", "psychology",
    "emotional", "security", "attachment", "seguridad", "naririnig", "patunayan",
    "healthy", "relationship", "tiwala", "communication", "understanding",
    "magtiwala", "deserve", "nagdududa", "maramdaman",
}

def ts(t):
    h = int(t // 3600); m = int((t % 3600) // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: W,Lilita One,102,&H00FFFFFF,&H00FFFFFF,&H00000000,&H78000000,1,0,0,0,100,100,1,0,1,9,3,5,40,40,0,1
Style: Q,Lilita One,56,&H00F2F7FF,&H00F2F7FF,&H00000000,&H80000000,0,1,0,0,100,100,1,0,1,6,3,5,70,70,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

lines = []
for k, w in enumerate(fixed):
    nxt = fixed[k + 1]["s"] if k + 1 < len(fixed) else None
    end = nxt if (nxt is not None and nxt - w["e"] < 0.42) else min(95.15, w["e"] + 0.14)
    core = re.sub(r"[^a-z]", "", w["w"].lower())
    col = r"\1c&H3BD4FF&" if core in KEYWORDS else r"\1c&HFFFFFF&"
    txt = w["w"]
    lines.append(f"Dialogue: 0,{ts(w['s'])},{ts(end)},W,,0,0,0,,{{\\pos(540,1680)\\fscx88\\fscy88\\t(0,65,\\fscx100\\fscy100){col}}}{txt}")

# Closing on-screen English quote on the golden promenade during the 3.6s music tail
lines.append(
    r"Dialogue: 1,0:01:35.20,0:01:38.55,Q,,0,0,0,,{\pos(540,1470)\fad(450,550)}Love is not just about saying it.\N{\1c&H3BD4FF&}It's about making someone feel it."
)

open(APATH, "w", encoding="utf-8").write(head + "\n".join(lines) + "\n")
print(f"wrote {len(fixed)} words + closing quote -> {APATH}")
