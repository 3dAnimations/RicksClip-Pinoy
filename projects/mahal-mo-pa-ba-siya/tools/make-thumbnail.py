"""Universal social thumbnail overlay (Skill/social-thumbnail/SKILL.md).

Base art (text-free, from project renderer) + short headline in the central safe area.
Usage:
  uv run --with pillow --with numpy python3 tools/make-thumbnail.py \
      --base <1080x1920 base image> --out <Cover.jpg> \
      --headline "HINDI KA NEEDY" [--sub "Gusto Mo Lang Maramdaman Na Mahal Ka."]
Safe area: text block bottom anchored at y=1480 (inside IG-grid center crop, clear of
top/bottom UI edges); text width capped at 920px (x>=80 margins). Lilita One, black stroke.
"""
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/home/woopsy/project/AiContent/Skill/ricks-clip/tools/fonts/LilitaOne.ttf"
W, H = 1080, 1920
YELLOW = (255, 212, 59)
WHITE = (255, 255, 255)

ap = argparse.ArgumentParser()
ap.add_argument("--base", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--headline", required=True, help="short hook headline, 3-7 words")
ap.add_argument("--sub", default="", help="optional smaller sub-line under the headline")
args = ap.parse_args()

img = Image.open(args.base).convert("RGB")
tw, th = img.size; target = W / H
if tw / th > target:
    nw = int(th * target); x0 = (tw - nw) // 2; img = img.crop((x0, 0, x0 + nw, th))
else:
    nh = int(tw / target); y0 = (th - nh) // 2; img = img.crop((0, y0, tw, y0 + nh))
img = img.resize((W, H), Image.LANCZOS)

# gentle darkening behind the text block zone (y 1000..1550), face area untouched
arr = np.asarray(img).astype(np.float64)
for y in range(1000, 1560):
    a = 0.38 * np.sin((y - 1000) / 560 * np.pi)  # smooth bump, max at block center
    arr[y] *= (1 - a)
img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(img)

def fit(text, size, maxw=920):
    while size > 28:
        f = ImageFont.truetype(FONT, size)
        if d.textlength(text, font=f) <= maxw:
            return f, size
        size -= 4
    return ImageFont.truetype(FONT, size), size

lines = [(args.headline.upper(), YELLOW, 150)]
if args.sub:
    lines.append((args.sub, WHITE, 84))
rendered = []
for text, col, base in lines:
    f, size = fit(text, base)
    rendered.append((text, col, f, size))
total_h = sum(s for *_, s in rendered) + 16 * (len(rendered) - 1)
y = 1480 - total_h  # block bottom anchored inside central safe area (<=1500)
for text, col, f, size in rendered:
    w = d.textlength(text, font=f)
    d.text(((W - w) / 2, y), text, font=f, fill=col, stroke_width=max(6, size // 9), stroke_fill=(20, 14, 10))
    y += size + 16
img.save(args.out, quality=92)
print(f"wrote {args.out} ({W}x{H}, headline={args.headline!r}, block bottom y=1480)")
