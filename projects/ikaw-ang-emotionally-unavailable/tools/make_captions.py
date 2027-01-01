"""Generate ASS one-word captions for "Paano Kung Ikaw Pala Ang Emotionally Unavailable?"
- Real refined Kuya Pedro word timings (data/words.json)
- Strictly one word at a time, plain bold Lilita One, NO background box (standing rule)
- Positioned at y=1680 on 1080x1920 (clear below characters)
- White bold text with warm yellow (#FFD43B -> ASS &H3BD4FF&) highlights on key words
- Skips standalone em-dash tokens so no lone dash flashes on screen
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WPATH = os.path.join(ROOT, "data", "words.json")
APATH = os.path.join(ROOT, "data", "captions.ass")

raw = json.load(open(WPATH, encoding="utf-8-sig"))
words = [w for w in raw if re.sub(r"[^a-zA-Z0-9']", "", w["w"]).strip() != ""]

for k in range(1, len(words)):
    assert words[k]["s"] >= words[k - 1]["s"], f"Non-monotonic at {k}: {words[k-1]} -> {words[k]}"

KEYWORDS = {
    "josh", "cold", "lumalayo", "lumalapit", "emotionally", "unavailable",
    "krista", "miss", "binasa", "nagtype", "binura", "busy", "trabaho",
    "natatakot", "magjojoke", "tahimik", "mawawala", "paolo", "sobra",
    "masaktan", "sarili", "sino", "follow",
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

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

lines = []
for k, w in enumerate(words):
    nxt = words[k + 1]["s"] if k + 1 < len(words) else None
    end = nxt if (nxt is not None and nxt - w["e"] < 0.42) else min(66.48, w["e"] + 0.16)
    if end <= w["s"] + 0.05:
        end = w["s"] + 0.08
    core = re.sub(r"[^a-z]", "", w["w"].lower())
    col = r"\1c&H3BD4FF&" if core in KEYWORDS else r"\1c&HFFFFFF&"
    txt = w["w"]
    lines.append(
        f"Dialogue: 0,{ts(w['s'])},{ts(end)},W,,0,0,0,,"
        f"{{\\pos(540,1680)\\fscx88\\fscy88\\t(0,65,\\fscx100\\fscy100){col}}}{txt}"
    )

open(APATH, "w", encoding="utf-8").write(head + "\n".join(lines) + "\n")
print(f"wrote {len(words)} words (skipped {len(raw) - len(words)} dash tokens) -> {APATH}")
