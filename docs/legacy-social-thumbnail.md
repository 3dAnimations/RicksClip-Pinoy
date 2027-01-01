---
name: social-thumbnail
description: One universal 1080x1920 vertical thumbnail for TikTok/Facebook Reels/Instagram Reels — big expressive subject, short bold headline in the central safe area, QC checklist before export.
---

# Universal Social Media Thumbnail Generation

Use for cover/thumbnail of every video. One master thumbnail only — no separate
platform versions (the video itself is 9:16 1080×1920 only; see brain single-ratio rule).

## Canvas
- 1080 × 1920 px, 9:16 portrait, sRGB. PNG preferred, JPG acceptable. Always this master size.

## Safe area & composition (hard rules)
- Main subject (face) large and **central** — dominates the upper-center frame.
- Headline inside the **central safe area**: keep critical subject + text within
  x ≈ 90–990, y ≈ 260–1500 (survives IG profile-grid 3:4 center crop y≈240–1680,
  TikTok/FB bottom UI, and small previews). **No important text at the very top/bottom edges.**
- Recognizable at small preview size: one subject, one headline, no clutter.
- Never stretch/distort elements.

## Design principles
Strong visual hook; communicates the topic instantly; clear hierarchy; readable on
mobile; strong text/background contrast; emotional expression + visual storytelling;
clean cinematic look matching the video's category (storytelling/emotional here).
Reference style: `Skill/ricks-clip/characters/refs/thumbnail-style-isa-ka-bang-avoidant.png`
(big shocked/expressive face, vibrant related scene, bold white+yellow title, thick black outline).

## Typography
- Short catchy headline, **3–7 words** preferred (hook words, not the full video title;
  a smaller sub-line may carry the rest of the title).
- Bold Lilita One (project caption font), white headline + yellow (#FFD43B) key line/word, thick black stroke.
- Never cover the face with text. Correct spelling always (we overlay text programmatically — no AI-rendered text).

## How we generate it here (programmatic, no image API needed)
1. Base art: render/paint a no-text base image at 1080×1920 — either a close-up
   frame from the project renderer (temporary `web/thumb.html` pattern: big character
   via `rick()` over a painted set background, rendered with headless Chrome) or the
   best expressive frame from the finished video re-framed big.
2. Overlay: `tools/make-thumbnail.py --base <img> --headline "<3-7 words>" [--sub "<subline>"] --out <jpg>`
   (Lilita One, bottom-anchored at y≈1480 inside the safe area, gradient behind text).
3. Save master to `Vids/Final/<Project>/Extras/Cover.jpg` (keep any plain frame-grab as `Cover-PlainFrame.jpg`).

## QC checklist (all YES before delivery)
- [ ] Exactly 1080 × 1920, 9:16
- [ ] Main subject clearly visible, face not covered by text
- [ ] Headline readable at mobile size, spelling correct
- [ ] Subject + headline inside central safe area (x 90–990, y 260–1500)
- [ ] No distorted faces/objects, no unnecessary clutter
- [ ] Recognizable in a small cropped preview (check a center 3:4 crop thumbnail)
- [ ] Accurately represents the video

**Final rule:** design for full-screen 9:16 first, always account for cropped/small
platform previews — one recognizable, professional, attention-grabbing thumbnail
that works across TikTok, Facebook Reels, and Instagram Reels.
