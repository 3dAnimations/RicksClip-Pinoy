# Workflow — ricks-clip end-to-end (local synthesis, 2026-12-29)

> Sources of truth if this file and the older docs disagree: `RULEBOOK.md` (QA gates),
> repo `AGENT.md` (delivery rules), and the project brain rules. This file just
> collects the caption / hashtag / thumbnail / approval flow in one place.

## 1. Pipeline (storyboard approval, then final render)

1. **Script + narration copy file** — script draft, then
   `narration-for-elevenlabs.md` (voice/settings header + tone-tagged spoken text)
   for the web-UI voice generation.
2. **Cast design sheet — approve first.** New characters get a design sheet;
   Josh approves before any scene work.
3. **Storyboard approval.** Show a still from each shot in timeline order, with
   extra frames for key actions. Revise the affected panels and skip the preview video.
4. **Final after storyboard approval.** 1080×1920 @ 30fps master
   (9:16 only; no 4:5/3:4 variants), captions burned in, SFX + music ducked under
   voice, loudness checked.
5. **QA gate before anything goes out** (`RULEBOOK.md`): still from the middle of
   EVERY shot on a contact sheet + `qa_motion.py final.mp4` PASS
   (≥95% moving, ≤4.5% dead, longest dead ≤0.7s, ≤2 hard cuts).

## 2. Hook structure (from analytics, applies to every video)

- **Question-first 0–10s**: on-screen hook question at 0:00, spoken question by ~2s,
  concrete contrast + first tease by ~8s. Re-hook every 10–15s.
- Shareable line at ~15–20s. Specific comment-trigger question at the end +
  follow/series CTA (Josh page outro: "Follow ka.").
- Shorter cuts retain better (60–78s sweet spot for the relationship format).

## 3. Captions

- Burned-in, word-by-word (1 word at a time), Lilita One, lower-third (`y≈1680`
  on 1080×1920), word timings refined against the waveform
  (`tools/refine-captions.py` in the repo root; syllable-spread drift on fast words).
- Delivery sidecars with the final: `Caption.txt` (below) + SRT kept in Extras.
- Caption text file format (`Caption.txt`):

  ```
  <Title — usually a question>

  <1–2 line hook description>

  <optional rule/tease lines>

  <closing question>

  #Hashtag1 #Hashtag2 #Hashtag3 #Hashtag4 #Hashtag5
  ```

## 4. Hashtags

- 5 hashtags at the end of `Caption.txt`, no spaces inside a tag.
- Mix: 1 brand/format tag + topic tags + 1 broad reach tag, e.g.
  `#ProjectZero #BlackLady #AnimatedHorror #HorrorStory #SurvivalHorror`
  (Project Zero, English page) — for the Filipino Josh page use the same pattern
  with the episode topic, e.g. `#TagalogStories #Relasyon …`.

## 5. Thumbnail / cover design

- 1080×1920 portrait `Cover.jpg` (file accepts JPG/PNG), same frame family as the
  video's payoff/key shot — character face big and readable at feed size.
- Big title text on the cover: 2–5 words, high contrast, readable in <1s
  (e.g. "THE BLACK LADY?" under the character art).
- Exported with the final package in `Extras/` next to `Caption.txt`, the Share
  copy (1080p30, smaller CRF), and the SRT.
- Platform notes: YouTube thumbnail = same Cover.jpg (16:9 platforms center-crop);
  TikTok custom cover must be uploaded at post time (see INTEGRATION.md in
  `tools/tiktok-auto-uploader/` — autotok `--cover` is broken, use `ui_upload.py`).
- **Make it with the bundled script** (`tools/make_thumbnail.py`, needs
  Pillow+numpy — see `INSTALL.md`):

  ```bash
  uv run --with pillow --with numpy python3 tools/make_thumbnail.py \
      --base <text-free 1080x1920 still> --out Cover.jpg \
      --headline "CAN YOU SURVIVE|THE BLACK LADY?" --sub "One night. Three rules."
  ```

  `"TOP|KEY"` = white top line + huge yellow key line; a single headline without
  `|` renders one auto-fit yellow line. Text block is anchored at y=1480
  (inside the central safe area, clear of platform UI).

## 6. What ships in a final package

```
Vids/Final/<slug>/
  <slug>-1080p30.mp4          master
  Extras/
    <slug>-Share-1080p30.mp4  share copy
    Cover.jpg                 thumbnail/cover
    Caption.txt               title + description + hashtags (copy-paste ready)
    <slug>.srt                captions sidecar
    Josh-Intro-1080p30.mp4    (Josh page videos)
```
