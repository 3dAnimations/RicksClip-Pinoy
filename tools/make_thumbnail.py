"""Make a 1080x1920 cover/thumbnail: base art + bold Lilita One headline.

Generalized from the per-project make_thumbnail/make_cover scripts.
Base art should be text-free (a still/render frame from your project).
Text sits in the central safe area (block bottom anchored at y=1480,
clear of TikTok/Shorts UI edges), width capped at 920px.

Usage:
  uv run --with pillow --with numpy python3 tools/make_thumbnail.py \
      --base base.jpg --out Cover.jpg --headline "CAN YOU SURVIVE|THE BLACK LADY?" \
      --sub "One night. Three rules."

  # single-line form also works:
  uv run --with pillow --with numpy python3 tools/make_thumbnail.py \
      --base base.jpg --out Cover.jpg --headline "HINDI KA NEEDY" --sub "Gusto mo lang maramdaman na mahal ka."

Headline syntax:
  "ONE LINE"            -> one yellow line, auto-fit (base size 150)
  "SMALL TOP|BIG KEY"   -> white top line + huge yellow key line (bakit-cover style)
  --sub "..."           -> optional smaller white line under the headline
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
YELLOW = (255, 212, 59)
WHITE = (255, 255, 255)
INK = (20, 14, 10)

FONT = Path(__file__).resolve().parent / "fonts" / "LilitaOne.ttf"
if not FONT.exists():  # fallbacks if run from a copied location
    for cand in [Path.cwd() / "tools" / "fonts" / "LilitaOne.ttf",
                 Path(__file__).resolve().parent.parent / "tools" / "fonts" / "LilitaOne.ttf"]:
        if cand.exists():
            FONT = cand
            break


def main() -> None:
    ap = argparse.ArgumentParser(description="1080x1920 cover/thumbnail from base art + headline text")
    ap.add_argument("--base", required=True, help="text-free base image (any size; center-cropped to 9:16)")
    ap.add_argument("--out", required=True, help="output Cover.jpg path")
    ap.add_argument("--headline", required=True, help="'ONE LINE' or 'SMALL TOP|BIG KEY LINE'")
    ap.add_argument("--sub", default="", help="optional smaller white sub-line under the headline")
    ap.add_argument("--quality", type=int, default=92, help="JPEG quality (default 92)")
    args = ap.parse_args()

    if not FONT.exists():
        raise SystemExit(f"Lilita One font not found (looked at {FONT}) — keep tools/fonts/LilitaOne.ttf with the skill")

    img = Image.open(args.base).convert("RGB")
    tw, th = img.size
    target = W / H
    if tw / th > target:
        nw = int(th * target)
        x0 = (tw - nw) // 2
        img = img.crop((x0, 0, x0 + nw, th))
    else:
        nh = int(tw / target)
        y0 = (th - nh) // 2
        img = img.crop((0, y0, tw, y0 + nh))
    img = img.resize((W, H), Image.LANCZOS)

    # Gentle darkening behind the text zone (y 1000..1560), face area untouched.
    arr = np.asarray(img).astype(np.float64)
    for y in range(1000, 1560):
        a = 0.38 * np.sin((y - 1000) / 560 * np.pi)  # smooth bump, max at block center
        arr[y] *= (1 - a)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)

    def fit(text, size, maxw=920):
        while size > 28:
            f = ImageFont.truetype(str(FONT), size)
            if d.textlength(text, font=f) <= maxw:
                return f, size
            size -= 4
        return ImageFont.truetype(str(FONT), size), size

    if "|" in args.headline:
        top, key = [s.strip() for s in args.headline.split("|", 1)]
        lines = [(top.upper(), WHITE, 118), (key.upper(), YELLOW, 230)]
    else:
        lines = [(args.headline.upper(), YELLOW, 150)]
    if args.sub:
        lines.append((args.sub, WHITE, 84))

    rendered = []
    for text, col, base in lines:
        f, size = fit(text, base)
        rendered.append((text, col, f, size))
    gap = 14
    total_h = sum(s for *_, s in rendered) + gap * (len(rendered) - 1)
    y = 1480 - total_h  # block bottom anchored inside the central safe area (<=1500)
    for text, col, f, size in rendered:
        w = d.textlength(text, font=f)
        x = (W - w) / 2
        sw = max(6, size // 9)
        # hard offset pop shadow, then the crisp outlined headline
        d.text((x + 8, y + 10), text, font=f, fill=INK, stroke_width=sw, stroke_fill=INK)
        d.text((x, y), text, font=f, fill=col, stroke_width=sw, stroke_fill=INK)
        y += size + gap

    img.save(args.out, quality=args.quality)
    print(f"wrote {args.out} ({W}x{H}, headline={args.headline!r}, block bottom y=1480)")


if __name__ == "__main__":
    main()
