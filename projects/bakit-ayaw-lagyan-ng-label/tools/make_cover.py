"""Generate V2 Neon Midnight Manila Cover.jpg in the 'Isa Ka Bang AVOIDANT?' style:
Big shocked Sofia close-up + vibrant rainy 7-TWENTY backdrop + 'SEEN · 11:42 PM' sticker
+ bold 2-line Lilita One headline (white top line + huge yellow key word, thick black stroke).
"""
import os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = "/home/woopsy/project/AiContent/Skill/ricks-clip/tools/fonts/LilitaOne.ttf"
BASE = os.path.join(ROOT, "review", "thumb_base.jpg")
OUT_FINAL = "/home/woopsy/project/AiContent/Vids/Final/Bakit-Ayaw-Nating-Lagyan-Ng-Label/Extras/Cover.jpg"
OUT_REV = os.path.join(ROOT, "review", "Cover.jpg")

W, H = 1080, 1920
YELLOW = (255, 225, 77)
WHITE = (255, 255, 255)
INK = (14, 14, 22)

img = Image.open(BASE).convert("RGB").resize((W, H), Image.LANCZOS)

# Smooth dark gradient scrim behind the lower title zone so text pops without dimming Sofia's face
arr = np.asarray(img).astype(np.float64)
for y in range(1060, H):
    a = 0.56 * min(1.0, (y - 1060) / 360.0)
    arr[y] *= (1.0 - a)
img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(img)

def fit(text, size, maxw=940):
    while size > 40:
        f = ImageFont.truetype(FONT, size)
        if d.textlength(text, font=f) <= maxw:
            return f, size
        size -= 4
    return ImageFont.truetype(FONT, size), size

f1, s1 = fit("Bakit Walang", 118)
f2, s2 = fit("LABEL?", 250)

gap = 6
total_h = s1 + gap + s2
y1 = 1490 - total_h
y2 = y1 + s1 + gap

for text, f, size, col, y in [
    ("Bakit Walang", f1, s1, WHITE, y1),
    ("LABEL?", f2, s2, YELLOW, y2),
]:
    w = d.textlength(text, font=f)
    x = (W - w) / 2
    sw = max(10, size // 9)
    # Hard offset pop shadow
    d.text((x + 10, y + 12), text, font=f, fill=INK, stroke_width=sw, stroke_fill=INK)
    # Main crisp white/yellow outlined headline
    d.text((x, y), text, font=f, fill=col, stroke_width=sw, stroke_fill=INK)

os.makedirs(os.path.dirname(OUT_FINAL), exist_ok=True)
img.save(OUT_FINAL, quality=93)
img.save(OUT_REV, quality=93)
print(f"wrote {OUT_FINAL} ({W}x{H}, y1={y1}, y2={y2}, bottom={y2+s2})")
