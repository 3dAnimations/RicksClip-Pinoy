"""Assurance thumbnail: generated base art + title overlay (Isa Ka Bang AVOIDANT? style).
- Big-face base art (renders/thumbnail-base-gen.*) center-cropped to 1080x1920
- Dark gradient on bottom 45% for text legibility
- Lilita One title: white line / yellow line / white line, thick black stroke, bottom-anchored
Run: uv run --with pillow --with numpy python3 tools/make_thumbnail.py
Output: renders/Cover-Thumbnail-V2.jpg (1080x1920)
"""
import glob, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = "/home/woopsy/project/AiContent/Skill/ricks-clip/tools/fonts/LilitaOne.ttf"
src = sorted(glob.glob(os.path.join(ROOT, "renders", "thumbnail-base-gen.*")))[0]
img = Image.open(src).convert("RGB")
W, H = 1080, 1920
# center-crop to 9:16 then resize
tw, th = img.size; target = W / H
if tw / th > target:
    nw = int(th * target); x0 = (tw - nw) // 2; img = img.crop((x0, 0, x0 + nw, th))
else:
    nh = int(tw / target); y0 = (th - nh) // 2; img = img.crop((0, y0, tw, y0 + nh))
img = img.resize((W, H), Image.LANCZOS)
# bottom gradient darken (45% -> bottom, alpha 0 -> 0.55)
arr = np.asarray(img).astype(np.float64)
for y in range(int(H * 0.55), H):
    a = (y - H * 0.55) / (H * 0.45) * 0.55
    arr[y] *= (1 - a)
img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(img)
LINES = [
    ("Hindi Ka Needy,", (255, 255, 255), 118),
    ("GUSTO MO LANG", (255, 212, 59), 150),
    ("Maramdaman Na Mahal Ka.", (255, 255, 255), 86),
]
def fit(text, size):
    while size > 30:
        f = ImageFont.truetype(FONT, size)
        if d.textlength(text, font=f) <= 980:
            return f, size
        size -= 4
    return ImageFont.truetype(FONT, size), size
rendered = []
for text, col, base in LINES:
    f, size = fit(text, base)
    rendered.append((text, col, f, size))
total_h = sum(s for *_, s in rendered) + 18 * (len(rendered) - 1)
y = H - 70 - total_h
for text, col, f, size in rendered:
    w = d.textlength(text, font=f)
    x = (W - w) / 2
    d.text((x, y), text, font=f, fill=col, stroke_width=max(6, size // 9), stroke_fill=(20, 14, 10))
    y += size + 18
out = os.path.join(ROOT, "renders", "Cover-Thumbnail-V2.jpg")
img.save(out, quality=92)
print(f"wrote {out} from {src}")
