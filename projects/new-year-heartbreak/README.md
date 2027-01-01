# 01/01, ’Di Pa Rin Tayo

Josh approved Rhea and Bianca on January 1, 2027. Review the numbered panels before producing the movie. These tools generate stills only.

## Review

Run from the repository root.

```bash
bash tools/render.sh new-year-heartbreak storyboard
bash tools/render.sh new-year-heartbreak check
node studio/ricks-clip/projects/new-year-heartbreak/tools/check-review.mjs
```

The first command renders missing sets in Blender 4.1 Eevee. To refresh the sets after changing a scene, run the relevant script with `bash tools/blender.sh -b --factory-startup -y -t 7 --python-exit-code 1 -P` followed by the path to `tools/terrace.py` or `tools/apartment.py` under this project.

Open `Vids/Revision/new-year-heartbreak/Storyboard.html` locally. The file includes a lightweight copy of every still, the original narration, transcript and cast sheets. Click any line to seek, or choose a number from the gallery. Use the individual full-resolution files under `Frames/` to inspect details. The seven numbered sheets show nine panels each. The optional `tools/inline.mjs` generates a smaller embed for T3 from the completed review.

## Continuity

- The approved red dress, gold clips, star bracelet and teal crescent case stay with Rhea. Bianca has twin ponytails and a purple hoodie. Josh appears only as the presenter.
- The phone never sends an outgoing message. Panels 14 and 18 show unsent drafts. Panels 16 and 20 show each deletion. Panel 56 is the read receipt.
- On the last countdown beat, cut from the memory of clasped hands to the phone in the present. Keep the hands near the same focal point. Panel 57 turns the phone face down.
- One take in `Narration/new-year-heartbreak/original.mp3` runs for 93.649 seconds. The archived script has delivery tags. The overlay follows the spoken words. Project timing uses 2,810 frames at 30 fps and half-open shot ranges in `review/cuts.json`.
- Confirm the music and storyboard before final production. Animate the characters and 3D camera from source. The numbered stills are for review.
